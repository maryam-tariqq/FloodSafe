"use client";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/AppContext";
import { api } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { Card } from "@/components/ui";

export default function SkillsPage() {
  const { safe, msg } = useApp();
  const [data] = useLoad("/skills/mine");
  const [picked, setPicked] = useState([]);

  useEffect(() => {
    if (data) setPicked(data.skills);
  }, [data]);

  const toggle = (s) =>
    setPicked((p) => (p.includes(s) ? p.filter((x) => x !== s) : [...p, s]));

  const save = safe(async () => {
    await api("/skills/mine", { m: "PUT", b: { skills: picked } });
    msg("Skills saved");
  });

  if (!data) return <p className="m">Loading…</p>;
  return (
    <>
      <h3>My skills</h3>
      <p className="m">
        Pick what you can help with during rescue work. The authority sees
        these when assigning you a task.
      </p>
      <Card>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {data.options.map((s) => {
            const on = picked.includes(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => toggle(s)}
                aria-pressed={on}
                style={{
                  borderRadius: 999,
                  background: on ? "var(--teal)" : "var(--sky)",
                  color: on ? "#fff" : "var(--t)",
                }}
              >
                {s}
              </button>
            );
          })}
        </div>
        <p className="m">{picked.length} selected</p>
        <button onClick={save}>Save skills</button>
      </Card>
    </>
  );
}