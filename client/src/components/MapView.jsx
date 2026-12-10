"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import "leaflet/dist/leaflet.css";
import { useApp } from "@/lib/AppContext";
import { esc, fmt } from "@/lib/format";

const SEV = { High: "#F39C12", Medium: "#0073CF", Low: "#7FB8E3" }; // FloodSafe palette: amber / flood blue / light blue
// MUI "FloodRounded" icon path (Material Design icons, Apache-2.0)
const FLOOD_PATH =
  "M18.67 19c-1.95 0-2.09 1-3.33 1-1.19 0-1.42-1-3.33-1-1.95 0-2.1 1-3.34 1-1.24 0-1.38-1-3.33-1-1.54 0-1.96.62-2.67.88-.4.15-.67.52-.67.95 0 .71.72 1.19 1.38.94.77-.29 1.11-.77 1.96-.77 1.24 0 1.38 1 3.33 1 1.95 0 2.1-1 3.34-1 1.22 0 1.4 1 3.33 1 1.93 0 2.1-1 3.33-1 .84 0 1.18.47 1.95.77.66.26 1.38-.23 1.38-.94v-.01c0-.42-.27-.8-.67-.94-.71-.26-1.12-.88-2.66-.88zm-9.99-1.5c1.95 0 2.09-1 3.33-1 1.19 0 1.42 1 3.33 1 1.95 0 2.09-1 3.33-1 .82 0 1.17.46 1.93.76.66.26 1.38-.23 1.38-.94 0-.42-.26-.79-.65-.94-.29-.11-.54-.27-.83-.43l-2.02-7.53 1.17.47c.51.21 1.09-.04 1.29-.55.21-.51-.05-1.1-.57-1.29l-9.24-3.54c-.81-.31-1.72-.06-2.27.61l-6.23 7.7c-.35.43-.28 1.06.16 1.4.43.34 1.06.26 1.39-.17l.78-1 .93 3.48c-.18-.02-.35-.05-.56-.05-1.54 0-1.95.62-2.66.88-.4.17-.67.55-.67.97 0 .7.69 1.19 1.35.95.8-.29 1.18-.78 2-.78 1.19 0 1.42 1 3.33 1zm5.36-7.32 1.42 5.31c-1.34.09-1.47-.99-3.47-.99-.36 0-.65.04-.91.1l-.91-3.39 3.87-1.03z";

// Pin colours: red = draft (not submitted yet), blue = flood report,
// dark slate = assistance request, status colours = relief center
const DRAFT = "#E63946";
const HELP = "#2C3E50";

// shared teardrop; `inner` is the white glyph drawn inside it
const pinIcon = (L, color, inner, opacity = 1) =>
  L.divIcon({
    className: "flood-pin",
    html: `<svg width="44" height="54" viewBox="0 0 44 54" xmlns="http://www.w3.org/2000/svg" style="opacity:${opacity}">
      <path d="M22 52C22 52 3 34 3 21a19 19 0 0 1 38 0C41 34 22 52 22 52Z" fill="${color}" stroke="#fff" stroke-width="2.5"/>
      ${inner}
    </svg>`,
    iconSize: [44, 54],
    iconAnchor: [22, 52],
    popupAnchor: [0, -50],
  });

const badge = (text, size, fill) => `<circle cx="22" cy="21" r="13" fill="#fff"/>
  <text x="22" y="${21 + size * 0.36}" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="${size}" font-weight="800" fill="${fill}">${text}</text>`;

const GLYPH = {
  flood: `<g transform="translate(10 9)"><path d="${FLOOD_PATH}" fill="#fff"/></g>`, // flood report
  sos: badge("SOS", 10, HELP), // assistance request
  rc: badge("RC", 14, "#1A535C"), // relief center
  dot: `<circle cx="22" cy="21" r="6" fill="#fff"/>`, // plain location pin
};

const floodPin = (L, color, opacity) => pinIcon(L, color, GLYPH.flood, opacity);
const helpPin = (L) => pinIcon(L, HELP, GLYPH.sos);
const reliefPin = (L, color) => pinIcon(L, color, GLYPH.rc);

// draft pin: plain red pin, no symbol
const draftPin = (L) => pinIcon(L, DRAFT, "");

// pages where a pin is placed: flood zones must not swallow those clicks
const PLACING = ["/report", "/assist"];

export default function MapView() {
  const { MD, mine, locate, pin, setPin, mode, zpts, setZpts, mapRef } = useApp();
  const path = usePathname();
  const el = useRef(null);
  const Lr = useRef(null),
    layers = useRef(null),
    pinM = useRef(null),
    locM = useRef(null),
    zl = useRef(null);

  const modeRef = useRef(mode);
  modeRef.current = mode;
  const [ready, setReady] = useState(false);

  // create the map once, client-side only (Leaflet needs `window`)
  useEffect(() => {
    let m,
      ro,
      dead = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (dead) return;
      Lr.current = L;
      m = L.map(el.current, { preferCanvas: true }).setView(
        [33.684, 73.0479],
        11,
      );
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        updateWhenZooming: false,
        keepBuffer: 4,
      }).addTo(m);
      layers.current = L.featureGroup().addTo(m);
      m.on("click", (e) => {
        if (modeRef.current === "zone")
          setZpts((p) => [...p, [e.latlng.lat, e.latlng.lng]]);
        else setPin(e.latlng);
      });
      mapRef.current = m;
      m.locate({ setView: true, maxZoom: 14 });
      ro = new ResizeObserver(() => m.invalidateSize());
      ro.observe(el.current);
      setReady(true);
    })();
    return () => {
      dead = true;
      ro?.disconnect();
      m && m.remove();
      mapRef.current = null;
      setReady(false);
    };
  }, []);

  // verified reports, flood zones, relief centers
  useEffect(() => {
    if (!ready) return;
    const L = Lr.current,
      g = layers.current;
    g.clearLayers();
    MD.zones.forEach((z) =>
      L.geoJSON(z.g, {
        interactive: !PLACING.includes(path),
        bubblingMouseEvents: true,
        style: {
          color: SEV[z.severity] || "#0073CF",
          fillOpacity: 0.3,
          weight: 2,
        },
      })
        .bindPopup(`<b>${esc(z.name)}</b><br>Flood zone · ${esc(z.severity)}`)
        .addTo(g),
    );
    MD.reports.forEach((r) =>
      L.marker([r.g.coordinates[1], r.g.coordinates[0]], {
        icon: floodPin(L, "#0073CF"),
      })
        .bindPopup(
          `<b>Verified flood report</b><br>${esc(r.description)}<br>${fmt(r.created_at)}`,
        )
        .addTo(g),
    );
    // the resident's own submissions stay on the map after sending
    (mine?.reports || [])
      .filter((r) => r.status === "PENDING" && r.lat != null)
      .forEach((r) =>
        L.marker([r.lat, r.lng], { icon: floodPin(L, "#0073CF", 0.6) })
          .bindPopup(
            `<b>Your flood report</b><br>Awaiting verification<br>${esc(r.description)}<br>${fmt(r.created_at)}`,
          )
          .addTo(g),
      );
    (mine?.requests || [])
      .filter((r) => r.status !== "RESOLVED" && r.lat != null)
      .forEach((r) =>
        L.marker([r.lat, r.lng], { icon: helpPin(L) })
          .bindPopup(
            `<b>Your assistance request</b><br>${esc(r.status.replace("_", " ").toLowerCase())} · ${r.people} people<br>${esc(r.need)}<br>${fmt(r.created_at)}`,
          )
          .addTo(g),
      );
    MD.centers.forEach((c) =>
      L.marker([c.g.coordinates[1], c.g.coordinates[0]], {
        icon: reliefPin(
          L,
          c.status !== "OPEN"
            ? "#9AA9B2"
            : c.available >= c.capacity
              ? "#F39C12"
              : "#48C9B0",
        ),
      })
        .bindPopup(
          `<b>${esc(c.name)}</b><br>${esc(c.status)} · ${c.available}/${c.capacity} spaces<br><small>Updated ${fmt(c.updated_at)}</small>`,
        )
        .addTo(g),
    );
  }, [ready, MD, mine, path]);

  // report located by the admin: its own pin, opened with the report text
  useEffect(() => {
    if (!ready) return;
    locM.current?.remove();
    locM.current = null;
    if (locate) {
      locM.current = Lr.current
        .marker([locate.lat, locate.lng], {
          icon: floodPin(Lr.current, "#0073CF", 1),
          zIndexOffset: 900,
        })
        .addTo(mapRef.current)
        .bindPopup(`<b>${esc(locate.name || "Flood report")}</b><br>${esc(locate.description || "")}`);
      locM.current.openPopup();
    }
  }, [ready, locate]);

  // draft pin: red until the report / request is submitted
  useEffect(() => {
    if (!ready) return;
    pinM.current?.remove();
    pinM.current = null;
    if (pin)
      pinM.current = Lr.current
        .marker(pin, {
          icon: draftPin(Lr.current),
          zIndexOffset: 1000, // draft pin always on top
        })
        .addTo(mapRef.current);
  }, [ready, pin, path]);

  // flood zone being drawn
  useEffect(() => {
    if (!ready) return;
    zl.current?.remove();
    zl.current = zpts.length
      ? Lr.current
          .polygon(zpts, { color: "#F39C12", dashArray: "4" })
          .addTo(mapRef.current)
      : null;
  }, [ready, zpts]);

  return <div id="map" ref={el} />;
}