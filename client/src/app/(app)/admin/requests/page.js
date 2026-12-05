
"use client";
import { useState } from "react";
import { useApp } from "@/lib/AppContext";
import { api } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Badge, Card, Empty, Select } from "@/components/ui";

function ReqCard({ x, vols, reload }) {
  const { safe, flyTo } = useApp();
  const [vol0, setVol] = useState("");
  const vol = vol0 || vols[0]?.id || "";

  // Find the currently selected volunteer
  const chosen = vols.find((u) => String(u.id) === String(vol));

  const [pri, setPri] = useState("Medium");

  const accept = safe(async () => {
    await api(`/requests/${x.id}/accept`, { m: "POST" });
    reload();
  });

  const assign = safe(async () => {
    if (!vol) throw Error("No volunteers are registered yet");
    await api(`/requests/${x.id}/assign`, {
      m: "POST",
      b: { volunteer_id: vol, priority: pri },
    });
    reload();
  });

  return (
    <Card>
      #{x.id} <Badge s={x.status} />

      <p>
        <b>{x.name}</b> ({x.contact})<br />
        {x.people} people · {x.need}
        <br />
        <small className="m">{x.center || "No center"}</small>
      </p>

      <button className="g" onClick={() => flyTo(x.lat, x.lng)}>
        Locate
      </button>

      {x.status === "PENDING" && <button onClick={accept}>Accept</button>}

      {x.status === "ACCEPTED" && (
        <>
          <div className="a-fields">
            <div className="a-field">
              <span className="lbl">Volunteer</span>

              <Select
                value={vol}
                onChange={setVol}
                options={vols.map((u) => ({ value: u.id, label: u.name }))}
                placeholder="No volunteers"
              />

              {chosen && (
                <small className="m">
                  Skills:{" "}
                  {chosen.skills?.length
                    ? chosen.skills.join(", ")
                    : "none added yet"}
                </small>
              )}
            </div>

            <div className="a-field">
              <span className="lbl">Task priority</span>

              <Select
                value={pri}
                onChange={setPri}
                options={["Low", "Medium", "High"].map((v) => ({
                  value: v,
                  label: v,
                }))}
              />
            </div>
          </div>

          {!vols.length && <p className="m">No volunteers registered yet.</p>}

          <button className="a-assign" onClick={assign}>
            Assign volunteer
          </button>
        </>
      )}

      {x.status !== "PENDING" && x.status !== "ACCEPTED" && x.volunteer && (
        <p className="m">
          <b>Volunteer:</b> {x.volunteer} · <b>Task priority:</b> {x.priority} ·{" "}
          <b>Task status:</b> {x.task_status}
        </p>
      )}
    </Card>
  );
}

export default function RequestsPage() {
  const [r, reload] = useLoad("/requests", 5000);
  const [v] = useLoad("/volunteers", 15000);

  return (
    <>
      <h3>Assistance requests</h3>

      {r &&
        v &&
        (r.length ? (
          r.map((x) => (
            <ReqCard key={x.id + x.status} x={x} vols={v} reload={reload} />
          ))
        ) : (
          <Empty />
        ))}
    </>
  );
}
