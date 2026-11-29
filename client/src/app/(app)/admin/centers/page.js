"use client";
import { useState } from "react";
import { useApp } from "@/lib/AppContext";
import { api } from "@/lib/api";
import { fmt } from "@/lib/format";
import { Badge, Card, Empty, PinInfo, Select } from "@/components/ui";
import { useConfirm } from "@/components/Confirm";

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
// stops typing - + e . in number boxes (so no negatives or decimals)
const noSign = (e) =>
  ["-", "+", "e", "E", "."].includes(e.key) && e.preventDefault();

function CenterRow({ c }) {
  const { safe, loadMap, pin, setPin } = useApp();
  const ask = useConfirm();
  const [nm, setNm] = useState(c.name);
  const [cap, setCap] = useState(c.capacity);
  const [av, setAv] = useState(c.available);
  const [st, setSt] = useState(c.status);
  const [move, setMove] = useState(false);

  // free spaces can never go below 0 or above the capacity
  const setAvail = (v) =>
    setAv(v === "" ? "" : String(clamp(Math.floor(+v) || 0, 0, +cap || 0)));
  // lowering the capacity also lowers free spaces if needed
  const setCapacity = (v) => {
    if (v === "") return setCap("");
    const n = Math.max(0, Math.floor(+v) || 0);
    setCap(String(n));
    if (+av > n) setAv(String(n));
  };
  // empty boxes become 0 when you click away
  const fix = () => {
    if (av === "") setAv("0");
    if (cap === "") setCap("0");
  };

  const save = safe(async () => {
    if (!nm.trim()) throw Error("Center name is required");
    if (!(+cap >= 0) || !(+av >= 0))
      throw Error("Capacity and available must be 0 or more");
    if (+av > +cap)
      throw Error("Available spaces can't be more than the total capacity");
    const b = { name: nm, capacity: cap, available: av, status: st };
    if (move) {
      if (!pin) throw Error("Tap the map to choose the new location");
      b.lat = pin.lat;
      b.lng = pin.lng;
    }
    await api("/centers/" + c.id, { m: "PUT", b });
    if (move) setPin(null);
    await loadMap();
  });
  const del = safe(async () => {
    if (
      !(await ask({
        title: "Delete this relief center?",
        message: "This can't be undone.",
        confirm: "Delete",
      }))
    )
      return;
    await api("/centers/" + c.id, { m: "DELETE" });
    await loadMap();
  });
  return (
    <Card>
      <input value={nm} onChange={(e) => setNm(e.target.value)} />

      <div className="c-meta">
        <Badge s={c.status} />
        <span className={"c-free" + (c.available === 0 ? " full" : "")}>
          {c.available === 0
            ? `FULL · 0 of ${c.capacity} free`
            : `${c.available} of ${c.capacity} spaces free`}
        </span>
      </div>
      <small className="m">Updated {fmt(c.updated_at)}</small>

      <div className="c-fields">
        <div className="c-field">
          <span className="lbl">Free</span>
          <input
            type="number"
            min={0}
            max={+cap || 0}
            value={av}
            onChange={(e) => setAvail(e.target.value)}
            onKeyDown={noSign}
            onBlur={fix}
          />
        </div>
        <div className="c-field">
          <span className="lbl">Capacity</span>
          <input
            type="number"
            min={0}
            value={cap}
            onChange={(e) => setCapacity(e.target.value)}
            onKeyDown={noSign}
            onBlur={fix}
          />
        </div>
        <div className="c-field st">
          <span className="lbl">Status</span>
          <Select
            value={st}
            onChange={setSt}
            options={[
              { value: "OPEN", label: "OPEN" },
              { value: "CLOSED", label: "CLOSED" },
            ]}
          />
        </div>
      </div>

      <button className="c-save" onClick={save}>
        Save changes
      </button>

      <div className="c-foot">
        <label className="m">
          <input
            type="checkbox"
            checked={move}
            onChange={(e) => setMove(e.target.checked)}
          />
          <span>
            Move to the pin on the map
            {move && !pin ? " (tap the map first)" : ""}
          </span>
        </label>
        <button className="r" onClick={del}>
          Delete
        </button>
      </div>
    </Card>
  );
}

export default function CentersPage() {
  const { safe, pin, MD, loadMap } = useApp();
  const [f, setF] = useState({ name: "", capacity: "", available: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const add = safe(async () => {
    if (!f.name.trim()) throw Error("Center name is required");
    if (f.capacity === "" || f.available === "")
      throw Error("Enter both capacity and available spaces");
    if (!(+f.capacity >= 0) || !(+f.available >= 0))
      throw Error("Capacity and available must be 0 or more");
    if (+f.available > +f.capacity)
      throw Error("Available spaces can't be more than the total capacity");
    if (!pin) throw Error("Tap the map to place the center");
    await api("/centers", {
      m: "POST",
      b: { ...f, lat: pin.lat, lng: pin.lng },
    });
    setF({ name: "", capacity: "", available: "" });
    await loadMap();
  });
  return (
    <>
      <h3>Relief centers</h3>
      <Card>
        <PinInfo />
        <input
          value={f.name}
          onChange={set("name")}
          placeholder="Center name"
        />
        <div className="row">
          <input
            type="number"
            min={0}
            value={f.capacity}
            onChange={set("capacity")}
            onKeyDown={noSign}
            placeholder="Total Capacity"
            style={{ width: "48%" }}
          />
          <input
            type="number"
            min={0}
            max={f.capacity || undefined}
            value={f.available}
            onChange={set("available")}
            onKeyDown={noSign}
            placeholder="Free Spaces now"
            style={{ width: "48%" }}
          />
        </div>
        <button onClick={add}>Add center</button>
      </Card>
      {MD.centers.length ? (
        MD.centers.map((c) => <CenterRow key={c.id + c.updated_at} c={c} />)
      ) : (
        <Empty />
      )}
    </>
  );
}
