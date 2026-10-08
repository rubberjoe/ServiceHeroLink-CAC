"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Confetti } from "@/components/Confetti";
import { Printer, Share2 } from "lucide-react";

type Row = { id: string; date: string; organization: string; opportunity: string; shift: string; hours: number };
type Badge = { name: string; earned: boolean };
type Match = { id: string; title: string; city: string; matchScore?: number | null; organization?: { name: string } };

const LEVELS = [
  { min: 0, name: "Newcomer" },
  { min: 2, name: "Helper" },
  { min: 10, name: "Contributor" },
  { min: 25, name: "Champion" },
  { min: 50, name: "Community Hero" },
];
const GOAL = 40;

function useCountUp(target: number) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 900);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return Math.round(v * 100) / 100;
}

export default function HoursPage() {
  const [items, setItems] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [streak, setStreak] = useState(0);
  const [matches, setMatches] = useState<Match[]>([]);
  const [celebrate, setCelebrate] = useState<string[]>([]);
  const shown = useCountUp(total);

  useEffect(() => {
    fetch("/api/student/hours")
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || []);
        setTotal(d.totalHours || 0);
        setStreak(d.streakWeeks || 0);
        const b: Badge[] = d.badges || [];
        setBadges(b);
        // Celebrate badges earned since the last visit (the first visit just records a baseline)
        try {
          const earned = b.filter((x) => x.earned).map((x) => x.name);
          const raw = localStorage.getItem("vm_badges");
          if (raw !== null) {
            const fresh = earned.filter((n) => !(JSON.parse(raw) as string[]).includes(n));
            if (fresh.length) setCelebrate(fresh);
          }
          localStorage.setItem("vm_badges", JSON.stringify(earned));
        } catch {}
      })
      .finally(() => setLoading(false));
    fetch("/api/opportunities")
      .then((r) => r.json())
      .then((d) => {
        const list: Match[] = Array.isArray(d) ? d : d.opportunities || [];
        setMatches(list.filter((o) => o.matchScore != null).sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0)).slice(0, 3));
      })
      .catch(() => {});
  }, []);

  const level = [...LEVELS].reverse().find((l) => total >= l.min) || LEVELS[0];
  const next = LEVELS.find((l) => l.min > total);
  const pct = Math.min(100, (total / GOAL) * 100);

  async function share() {
    const text = `I've volunteered ${total} verified hours with VolunteerMatch!`;
    try {
      if (navigator.share) await navigator.share({ title: "My volunteer hours", text, url: window.location.origin });
      else { await navigator.clipboard.writeText(`${text} ${window.location.origin}`); alert("Copied to clipboard!"); }
    } catch {}
  }

  return (
    <div className="min-h-screen">
      {celebrate.length > 0 && <Confetti onDone={() => setCelebrate([])} />}
      <div className="print:hidden"><Navbar /></div>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        {celebrate.length > 0 && (
          <div role="status" className="fade-up mb-4 rounded-xl bg-amber-100 px-4 py-3 text-amber-900 print:hidden">
            🎉 New badge{celebrate.length > 1 ? "s" : ""} earned: <strong>{celebrate.join(", ")}</strong>
          </div>
        )}
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">My Volunteer Hours</h1>
            <p className="mt-1 text-slate-600">Hours from shifts your organization marked completed.</p>
          </div>
          <div className="flex gap-2 print:hidden">
            <button onClick={share} className="btn-secondary inline-flex items-center gap-2"><Share2 className="h-4 w-4" /> Share</button>
            <button onClick={() => window.print()} className="btn-secondary inline-flex items-center gap-2"><Printer className="h-4 w-4" /> Print / Save as PDF</button>
          </div>
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center gap-5">
            <span className="relative inline-flex h-24 w-24 items-center justify-center">
              <svg viewBox="0 0 36 36" className="h-24 w-24 -rotate-90" aria-hidden="true">
                <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3" className="stroke-slate-200" />
                <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${pct * 0.974} 100`} className="stroke-brand-600 transition-all duration-700" />
              </svg>
              <span className="absolute text-sm font-bold text-slate-800">{Math.round(pct)}%</span>
            </span>
            <div>
              <p className="text-sm text-slate-500">Total verified hours</p>
              <p className="text-5xl font-bold text-brand-700">{shown}</p>
              <p className="text-xs text-slate-500">of a {GOAL}-hour goal</p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-sm text-slate-500">Level</p>
              <p className="text-xl font-bold text-slate-900">{level.name}</p>
              <p className="text-xs text-slate-500">{next ? `${Math.round((next.min - total) * 100) / 100} more hours to ${next.name}` : "Top level reached!"}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 print:hidden">
          {badges.map((b) => (
            <span key={b.name} className={`rounded-full px-3 py-1 text-sm font-medium ${b.earned ? "bg-brand-100 text-brand-800" : "bg-slate-100 text-slate-400"}`}>
              {b.earned ? "🏅" : "🔒"} {b.name}
            </span>
          ))}
          <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800">🔥 {streak}-week streak</span>
        </div>
        <div className="mt-3 flex gap-4 text-sm print:hidden">
          <Link className="font-medium text-brand-700 underline" href="/certificate">Service certificate</Link>
          <a className="font-medium text-brand-700 underline" href="/api/student/calendar">Add upcoming shifts to my calendar (.ics)</a>
        </div>

        {matches.length > 0 && (
          <section className="mt-8 print:hidden">
            <h2 className="text-lg font-semibold text-slate-900">Your next step</h2>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {matches.map((m) => (
                <Link key={m.id} href={`/opportunities/${m.id}`} className="card p-4 transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
                  <p className="text-sm font-bold text-brand-700">{Math.round(m.matchScore ?? 0)}% match</p>
                  <p className="mt-1 font-medium text-slate-900">{m.title}</p>
                  <p className="text-sm text-slate-500">{m.organization?.name} · {m.city}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr><th className="p-3">Date</th><th className="p-3">Organization</th><th className="p-3">Opportunity</th><th className="p-3 text-right">Hours</th></tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="p-4" colSpan={4}><div className="skeleton h-5 w-full" /></td></tr>
              ) : items.length === 0 ? (
                <tr><td className="p-4 text-slate-500" colSpan={4}>No completed shifts yet. Scan a check-in code at your next shift to start earning hours.</td></tr>
              ) : (
                items.map((i) => (
                  <tr key={i.id} className="border-b border-slate-100 last:border-0">
                    <td className="p-3">{new Date(i.date).toLocaleDateString()}</td>
                    <td className="p-3">{i.organization}</td>
                    <td className="p-3">{i.opportunity} — {i.shift}</td>
                    <td className="p-3 text-right font-medium">{i.hours}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
