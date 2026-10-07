"use client";

import { useEffect, useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Printer } from "lucide-react";

type Row = { id: string; date: string; organization: string; opportunity: string; shift: string; hours: number };

export default function HoursPage() {
  const [items, setItems] = useState<Row[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/student/hours")
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || []);
        setTotal(d.totalHours || 0);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen">
      <div className="print:hidden">
        <Navbar />
      </div>
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">My Volunteer Hours</h1>
            <p className="mt-1 text-slate-600">Hours from shifts your organization marked completed.</p>
          </div>
          <button onClick={() => window.print()} className="btn-secondary inline-flex items-center gap-2 print:hidden">
            <Printer className="h-4 w-4" /> Print / Save as PDF
          </button>
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total verified hours</p>
          <p className="text-4xl font-bold text-brand-700">{total}</p>
        </div>

        <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="p-3">Date</th>
                <th className="p-3">Organization</th>
                <th className="p-3">Opportunity</th>
                <th className="p-3 text-right">Hours</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="p-4 text-slate-500" colSpan={4}>Loading…</td></tr>
              ) : items.length === 0 ? (
                <tr><td className="p-4 text-slate-500" colSpan={4}>No completed shifts yet.</td></tr>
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
