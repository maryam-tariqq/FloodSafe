"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/AppContext";
import { api } from "@/lib/api";
import { useLoad } from "@/lib/useLoad";
import { fmt } from "@/lib/format";
import { Card, Empty } from "@/components/ui";

const TABS = [["PENDING", "Pending"], ["VERIFIED", "Verified"], ["REJECTED", "Rejected"], ["ARCHIVED", "Archived"]];

export default function PendingPage() {
  const { safe, flyTo, loadMap, locate, setLocate } = useApp();
  const router = useRouter();

  // the located pin only lives while this page is open
  useEffect(() => () => setLocate(null), []);
  const [tab, setTab] = useState("PENDING");
  const [r, load] = useLoad("/reports?status=" + tab, 5000);
  const decide = safe(async (x, status) => {
    await api("/reports/" + x.id, { m: "PATCH", b: { status } });
    await loadMap();
    setLocate(null);
    // an accepted report goes straight to the zone editor with its location already pinned
    if (status === "VERIFIED") {
      router.push(`/admin/zones?lat=${x.lat}&lng=${x.lng}`);
      return;
    }
    load();
  });
  return (
    <>
      <h3>{TABS.find((t) => t[0] === tab)[1]} reports ({r?.length ?? 0})</h3>
      <div className="row">
        {TABS.map(([k, l]) => (
          <button key={k} className={tab === k ? "" : "g"} onClick={() => { setTab(k); }}>{l}</button>
        ))}
      </div>
      {r && (r.length ? r.map((x) => (
        <Card key={x.id}>
          <b>{x.name}</b> <small className="m">{fmt(x.created_at)}</small>
          <p>{x.description}</p>
          <div className="row">
            <button className="g" onClick={() => { setLocate({ lat: x.lat, lng: x.lng, name: x.name, description: x.description }); flyTo(x.lat, x.lng); }}>Locate</button>
            {(tab === "PENDING" || tab === "REJECTED") && <button onClick={() => decide(x, "VERIFIED")}>Verify</button>}
            {(tab === "PENDING" || tab === "VERIFIED") && <button className="r" onClick={() => decide(x, "REJECTED")}>Reject</button>}
            {tab === "VERIFIED" && <button className="g" onClick={() => decide(x, "ARCHIVED")}>Archive</button>}
          </div>
        </Card>
      )) : <Empty text={tab === "PENDING" ? "All clear " : "Nothing here yet."} />)}
    </>
  );
}