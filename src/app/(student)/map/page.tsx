"use client";

import { useEffect, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";

type Opp = { id: string; title: string; city: string; latitude?: number | null; longitude?: number | null; organization?: { name: string } };
/* eslint-disable @typescript-eslint/no-explicit-any */
declare global { interface Window { L?: any } }

const miles = (a: [number, number], b: [number, number]) => {
  const r = (x: number) => (x * Math.PI) / 180, R = 3958.8;
  const h = Math.sin(r(b[0] - a[0]) / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(r(b[1] - a[1]) / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

export default function MapPage() {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const layer = useRef<any>(null);
  const [opps, setOpps] = useState<Opp[]>([]);
  const [me, setMe] = useState<[number, number] | null>(null);
  const [radius, setRadius] = useState(25);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    fetch("/api/opportunities").then((r) => r.json()).then((d) => setOpps(Array.isArray(d) ? d : d.opportunities || []));
    const css = document.createElement("link");
    css.rel = "stylesheet"; css.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(css);
    const js = document.createElement("script");
    js.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    js.onload = () => {
      const L = window.L;
      map.current = L.map(el.current!).setView([41.85, -88.05], 10);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(map.current);
      layer.current = L.layerGroup().addTo(map.current);
      setReady(true);
    };
    document.body.appendChild(js);
    return () => map.current?.remove();
  }, []);

  const shown = opps.filter((o) => o.latitude != null && o.longitude != null && (!me || miles(me, [o.latitude!, o.longitude!]) <= radius));

  useEffect(() => {
    if (!ready) return;
    const L = window.L;
    layer.current.clearLayers();
    shown.forEach((o) =>
      L.marker([o.latitude, o.longitude]).addTo(layer.current)
        .bindPopup(`<b>${o.title}</b><br>${o.organization?.name || ""}<br>${o.city}<br><a href="/opportunities/${o.id}">View opportunity →</a>`)
    );
    if (me) L.circleMarker(me, { radius: 8 }).addTo(layer.current).bindPopup("You are here");
  }, [ready, shown.length, me]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Opportunities map</h1>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-700">
          <button className="btn-secondary" onClick={() => navigator.geolocation.getCurrentPosition((p) => { const c: [number, number] = [p.coords.latitude, p.coords.longitude]; setMe(c); map.current?.setView(c, 11); })}>
            Use my location
          </button>
          <label className="flex items-center gap-2">Within {radius} miles
            <input type="range" min={2} max={50} value={radius} onChange={(e) => setRadius(+e.target.value)} disabled={!me} />
          </label>
          <span>{shown.length} opportunities shown</span>
        </div>
        <div ref={el} className="mt-4 h-[70vh] w-full overflow-hidden rounded-xl border border-slate-200" />
      </main>
    </div>
  );
}
