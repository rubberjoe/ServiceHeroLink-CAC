"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";

const CAUSES = ["Animals", "Environment", "Education", "Youth", "Food Assistance", "Community Service", "Healthcare", "Family Support", "Disability Services", "History", "Arts & Culture", "Recreation", "Veterans"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function QuickStart() {
  const router = useRouter();
  const [interests, setInterests] = useState<string[]>([]);
  const [days, setDays] = useState<string[]>([]);
  const [travel, setTravel] = useState(15);
  const [saving, setSaving] = useState(false);
  const toggle = (list: string[], set: (v: string[]) => void, v: string) => set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const chip = (on: boolean) => `rounded-full border px-4 py-2 text-sm font-medium ${on ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white text-slate-700"}`;

  async function save() {
    setSaving(true);
    await fetch("/api/student/quickstart", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ interests, days, travel }) });
    router.push("/opportunities");
  }

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-900">Quick start</h1>
        <p className="mt-1 text-slate-600">Three taps and you will see matches picked for you.</p>
        <h2 className="mt-6 font-semibold">1. What do you care about?</h2>
        <div className="mt-2 flex flex-wrap gap-2">{CAUSES.map((c) => <button key={c} className={chip(interests.includes(c))} onClick={() => toggle(interests, setInterests, c)}>{c}</button>)}</div>
        <h2 className="mt-6 font-semibold">2. Which days are you free?</h2>
        <div className="mt-2 flex flex-wrap gap-2">{DAYS.map((d) => <button key={d} className={chip(days.includes(d))} onClick={() => toggle(days, setDays, d)}>{d}</button>)}</div>
        <h2 className="mt-6 font-semibold">3. How far will you travel? <span className="text-brand-700">{travel} miles</span></h2>
        <input type="range" min={2} max={50} value={travel} onChange={(e) => setTravel(+e.target.value)} className="mt-2 w-full" />
        <button className="btn-primary mt-8" disabled={saving || interests.length === 0} onClick={save}>{saving ? "Saving…" : "Show my matches"}</button>
      </main>
    </div>
  );
}
