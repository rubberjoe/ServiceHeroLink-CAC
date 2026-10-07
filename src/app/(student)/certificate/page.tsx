"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export default function Certificate() {
  const { data } = useSession();
  const [d, setD] = useState<{ items: { organization: string }[]; totalHours: number } | null>(null);
  useEffect(() => { fetch("/api/student/hours").then((r) => r.json()).then(setD); }, []);
  const orgs = Array.from(new Set((d?.items || []).map((i) => i.organization)));
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <button className="btn-secondary mb-4 print:hidden" onClick={() => window.print()}>Print / Save as PDF</button>
      <div className="rounded-2xl border-4 border-double border-brand-600 bg-white p-12 text-center">
        <p className="text-sm uppercase tracking-widest text-brand-700">VolunteerMatch</p>
        <h1 className="mt-2 text-4xl font-bold text-slate-900">Certificate of Service</h1>
        <p className="mt-8 text-slate-600">This certifies that</p>
        <p className="mt-2 text-3xl font-semibold">{data?.user?.name || "Volunteer"}</p>
        <p className="mt-6 text-slate-600">completed</p>
        <p className="text-6xl font-bold text-brand-700">{d?.totalHours ?? 0}</p>
        <p className="text-slate-600">verified volunteer hours{orgs.length ? ` with ${orgs.join(", ")}` : ""}.</p>
        <p className="mt-8 text-sm text-slate-500">Hours confirmed by each organization · Issued {new Date().toLocaleDateString()}</p>
      </div>
    </main>
  );
}
