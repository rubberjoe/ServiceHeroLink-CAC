"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import Link from "next/link";
import { formatDate } from "@/lib/utils";

interface App {
  id: string;
  status: string;
  matchScore?: number;
  createdAt: string;
  opportunity: {
    id: string;
    title: string;
    organization: { name: string };
  };
}

export default function ApplicationsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [apps, setApps] = useState<App[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;
    fetch("/api/applications")
      .then((r) => r.json())
      .then((data) => {
        setApps(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [status]);

  const statusColor: Record<string, string> = {
    SUBMITTED: "bg-amber-100 text-amber-800",
    REVIEWING: "bg-blue-100 text-blue-800",
    ACCEPTED: "bg-brand-100 text-brand-800",
    REJECTED: "bg-red-100 text-red-800",
    COMPLETED: "bg-slate-100 text-slate-700",
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-slate-900">My Applications</h1>
        <p className="mt-1 text-slate-600">
          Track the status of every opportunity you’ve applied to.
        </p>

        {loading ? (
          <div className="py-16 text-center text-slate-500">Loading...</div>
        ) : apps.length === 0 ? (
          <div className="card mt-8 py-12 text-center">
            <p className="text-slate-500">No applications yet.</p>
            <Link href="/opportunities" className="btn-primary mt-4 inline-flex">
              Browse opportunities
            </Link>
          </div>
        ) : (
          <div className="mt-8 space-y-3">
            {apps.map((app) => (
              <Link
                key={app.id}
                href={`/opportunities/${app.opportunity.id}`}
                className="card flex flex-col gap-2 p-5 transition hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-slate-900">
                    {app.opportunity.title}
                  </p>
                  <p className="text-sm text-slate-500">
                    {app.opportunity.organization.name} · Applied{" "}
                    {formatDate(app.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {app.matchScore != null && (
                    <span className="text-sm text-slate-500">
                      {app.matchScore}% match
                    </span>
                  )}
                  <span
                    className={`badge ${statusColor[app.status] || "bg-slate-100"}`}
                  >
                    {app.status}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
