"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { formatShiftDate, formatTimeRange } from "@/lib/shifts";
import { PersonalPlans } from "@/components/PersonalPlans";

export default function MyShiftsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [items, setItems] = useState<any[]>([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && session?.user?.role !== "STUDENT") {
      router.push("/org-dashboard");
    }
  }, [status, session, router]);

  function load() {
    fetch("/api/shifts/my")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []));
  }

  useEffect(() => {
    if (session?.user?.role === "STUDENT") load();
  }, [session]);

  async function setStatus(assignmentId: string, next: string) {
    setMsg("");
    const res = await fetch("/api/shifts/assignments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignmentId, status: next }),
    });
    const data = await res.json();
    if (!res.ok) {
      setMsg(data.error || "Failed");
      return;
    }
    setMsg(next === "CANCELLED" ? "Shift cancelled" : "Status updated");
    load();
  }

  const upcoming = items.filter((a) => a.status !== "COMPLETED");
  const past = items.filter((a) => a.status === "COMPLETED");

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="text-2xl font-bold text-slate-900">My Shifts</h1>
        <p className="mt-1 text-slate-600">
          Your assigned volunteer schedule
        </p>
        {msg && (
          <p className="mt-3 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800">
            {msg}
          </p>
        )}

        <h2 className="mt-8 mb-3 text-lg font-semibold text-slate-900">
          Upcoming
        </h2>
        {upcoming.length === 0 ? (
          <p className="text-slate-500">No upcoming shifts assigned yet.</p>
        ) : (
          <div className="space-y-3">
            {upcoming.map((a) => (
              <div key={a.id} className="card p-5">
                <p className="text-sm text-brand-700">
                  {a.shift?.opportunity?.organization?.name}
                </p>
                <h3 className="font-semibold text-slate-900">
                  {a.shift?.title}
                </h3>
                <p className="text-sm text-slate-600">
                  {formatShiftDate(a.shift?.date)} ·{" "}
                  {formatTimeRange(a.shift?.startTime, a.shift?.endTime)}
                </p>
                <p className="mt-2 text-sm text-slate-700">
                  Opportunity:{" "}
                  <Link
                    href={`/opportunities/${a.shift?.opportunity?.id}`}
                    className="text-brand-700 hover:underline"
                  >
                    {a.shift?.opportunity?.title}
                  </Link>
                </p>
                <p className="text-sm text-slate-700">
                  Role: <strong>{a.role?.name}</strong>
                </p>
                <p className="text-sm text-slate-500">Status: {a.status}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {a.status === "ASSIGNED" && (
                    <button
                      type="button"
                      className="btn-primary text-sm"
                      onClick={() => setStatus(a.id, "CONFIRMED")}
                    >
                      Confirm
                    </button>
                  )}
                  {a.status !== "CANCELLED" && (
                    <button
                      type="button"
                      className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-red-600"
                      onClick={() => setStatus(a.id, "CANCELLED")}
                    >
                      Withdraw
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {past.length > 0 && (
          <>
            <h2 className="mt-10 mb-3 text-lg font-semibold text-slate-900">
              Completed
            </h2>
            <div className="space-y-2">
              {past.map((a) => (
                <div key={a.id} className="rounded-lg border border-slate-100 bg-white p-4 text-sm">
                  {a.shift?.title} · {a.role?.name} ·{" "}
                  {formatShiftDate(a.shift?.date)}
                </div>
              ))}
            </div>
          </>
        )}

        {session?.user?.role === "STUDENT" && <PersonalPlans />}
      </main>
    </div>
  );
}
