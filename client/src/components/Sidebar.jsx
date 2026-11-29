"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useApp } from "@/lib/AppContext";
import { TABS } from "@/lib/roles";

export default function Sidebar() {
  const { user, ready } = useApp();
  const path = usePathname();
  const nav = useRef(null);
  const [y, setY] = useState(null); // dot position (px from top of the sidebar)
  const [animate, setAnimate] = useState(false); // off for the first placement, so it doesn't slide in from the top

  const place = () => {
    const on = nav.current?.querySelector("button.on");
    setY(on ? on.offsetTop + on.offsetHeight / 2 : null);
  };

  useLayoutEffect(place, [path, user, ready]);

  useEffect(() => {
    if (y !== null && !animate) {
      const id = requestAnimationFrame(() => setAnimate(true));
      return () => cancelAnimationFrame(id);
    }
  }, [y, animate]);

  useEffect(() => {
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, []);

  if (!ready) return <div id="nav" />;
  return (
    <div id="nav" ref={nav}>
      {y !== null && (
        <i
          className={"nav-dot" + (animate ? " go" : "")}
          style={{ transform: `translateY(${y}px)` }}
        />
      )}
      {TABS[user?.role || "guest"].map(([href, label]) => (
        <Link key={href} href={href}>
          <button className={path === href ? "on" : ""}>{label}</button>
        </Link>
      ))}
    </div>
  );
}
