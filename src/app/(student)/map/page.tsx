"use client";

import { useEffect, useRef, useState } from "react";
import { Navbar } from "@/components/Navbar";

type Opp = { id: string; title: string; city: string; latitude?: number | null; longitude?: number | null; organization?: { name: string } };
/* eslint-disable @typescript-eslint/no-explicit-any */
declare global { interface Window { L?: any } }

const CITY: Record<string, [number, number]> = {
  wheaton: [41.866, -88.107], naperville: [41.7508, -88.1535], "glen ellyn": [41.8775, -88.067],
  "downers grove": [41.8089, -88.0112], elmhurst: [41.8995, -87.9403], lombard: [41.88, -88.0078],
  lisle: [41.801, -88.074], hinsdale: [41.8009, -87.937], westmont: [41.7959, -87.9751],
  "oak brook": [41.8398, -87.9534], "carol stream": [41.9125, -88.1348], winfield: [41.8678, -88.1612],
  warrenville: [41.8181, -88.1812], "villa park": [41.8895, -87.9789], addison: [41.9317, -88.0092],
  bloomingdale: [41.9533, -88.0817], roselle: [41.9847, -88.0798], itasca: [41.975, -88.0073],
  "west chicago": [41.8848, -88.2034], woodridge: [41.7470, -88.0501], darien: [41.7519, -87.9739],
  bolingbrook: [41.6986, -88.0684], "wood dale": [41.9631, -87.9784], bensenville: [41.9553, -87.9400],
  "glendale heights": [41.9275, -88.0717], "clarendon hills": [41.7959, -87.9553], willowbrook: [41.7695, -87.9356],
  "burr ridge": [41.7498, -87.9187], "lombard il": [41.88, -88.0078],
};
const pos = (o: Opp): [number, number] | null => {
  if (o.latitude != null && o.longitude != null) return [o.latitude, o.longitude];
  const c = CITY[(o.city || "").trim().toLowerCase()];
  if (!c) return null;
  // tiny stable offset so several listings in one town don't sit exactly on top of each other
  const h = Array.from(o.id).reduce((n, ch) => n + ch.charCodeAt(0), 0);
  return [c[0] + ((h % 7) - 3) * 0.004, c[1] + (((h >> 3) % 7) - 3) * 0.004];
};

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

  const located = opps.map((o) => ({ o, p: pos(o) })).filter((x): x is { o: Opp; p: [number, number] } => x.p !== null);
  const shown = located.filter((x) => !me || miles(me, x.p) <= radius);

  useEffect(() => {
    if (!ready) return;
    const L = window.L;
    layer.current.clearLayers();
    shown.forEach(({ o, p }) =>
      L.marker(p).addTo(layer.current)
        .bindPopup(`<b>${o.title}</b><br>${o.organization?.name || ""}<br>${o.city}<br><a href="/opportunities/${o.id}">View opportunity →</a>`)
    );
    if (me) L.circleMarker(me, { radius: 8 }).addTo(layer.current).bindPopup("You are here");
    const pts = shown.map((x) => x.p).concat(me ? [me] : []);
    if (pts.length) map.current.fitBounds(L.latLngBounds(pts).pad(0.2), { maxZoom: 12 });
    else map.current.setView([41.85, -88.05], 10);
  }, [ready, shown.length, me, opps.length]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">Opportunities map</h1>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-700">
          <button className="btn-secondary" onClick={() => navigator.geolocation.getCurrentPosition((p) => { const c: [number, number] = [p.coords.latitude, p.coords.longitude]; setMe(c); })}>
            Use my location
          </button>
          <label className="flex items-center gap-2">Within {radius} miles
            <input type="range" min={2} max={50} value={radius} onChange={(e) => setRadius(+e.target.value)} disabled={!me} />
          </label>
          <span>{shown.length} of {opps.length} opportunities shown{opps.length === 0 ? " — none loaded yet" : ""}</span>
        </div>
        <div ref={el} className="mt-4 h-[70vh] w-full overflow-hidden rounded-xl border border-slate-200" />
      </main>
    </div>
  );
}
