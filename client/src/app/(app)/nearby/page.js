"use client";
import { useState } from "react";
import { useApp } from "@/lib/AppContext";
import { api } from "@/lib/api";
import { fmt } from "@/lib/format";
import { Badge, Card, Tank } from "@/components/ui";

export default function NearbyPage() {
  const { safe, flyTo, pin, msg } = useApp();
  const [res, setRes] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  const find = safe(async () => {
    setLoading(true);
    setSearched(false);
    setRes([]);
    try {
      // no device location (blocked or unsupported): use the pin dropped on the map instead
      const noLoc = (text) => {
        if (!pin)
          throw Error(text + " Or tap the map to drop a pin and try again.");
        msg("Using the pin you dropped on the map");
        return { lat: pin.lat, lng: pin.lng };
      };
      const p = pin
        ? (msg("Using the pin you dropped on the map"),
          { lat: pin.lat, lng: pin.lng })
        : !navigator.geolocation
          ? noLoc("Your browser doesn't support location.")
          : await new Promise((ok, no) =>
              navigator.geolocation.getCurrentPosition(
                (x) => ok({ lat: x.coords.latitude, lng: x.coords.longitude }),
                (err) => {
                  try {
                    ok(
                      noLoc(
                        err.code === 1
                          ? "Location is blocked. Allow it in your browser's site settings."
                          : "Couldn't get your location.",
                      ),
                    );
                  } catch (e) {
                    no(e);
                  }
                },
                { enableHighAccuracy: true, timeout: 10000 },
              ),
            );
      setRes(await api(`/centers/nearby?lat=${p.lat}&lng=${p.lng}`));
      setSearched(true);
    } finally {
      setLoading(false);
    }
  });

  return (
    <>
      <h3>Nearby relief centers</h3>
      <p className="m">
        Uses the pin you dropped on the map, or your device's location if there
        is no pin.
      </p>
      <button onClick={find} disabled={loading}>
        {loading ? "Searching…" : "Find nearest"}
      </button>
      {loading && (
        <p className="m">
          <span className="spin" /> Getting your location and checking nearby
          centers…
        </p>
      )}

      {searched && !loading && res.length === 0 && (
        <p className="m">No relief centres within 5000 m of you yet</p>
      )}

      {res.map((c) => (
        <Card key={c.id}>
          <div className="split">
            <div>
              <b
                style={c.status === "CLOSED" ? { color: "#d62828" } : undefined}
              >
                {c.name}
              </b>{" "}
              <Badge s={c.status} />
              <br />
              {c.km < 1
                ? `${Math.round(c.km * 1000)} m`
                : `${c.km.toFixed(1)} km`}{" "}
              ·{" "}
              {c.available > 0
                ? `${c.available} of ${c.capacity} spaces free`
                : `Full (0 of ${c.capacity} free)`}
              <br />
              <small className="m">Updated {fmt(c.updated_at)}</small>
              <br />
              <button className="g" onClick={() => flyTo(c.lat, c.lng)}>
                Show
              </button>
            </div>
            <Tank free={c.available} total={c.capacity} />
          </div>
        </Card>
      ))}
    </>
  );
}
