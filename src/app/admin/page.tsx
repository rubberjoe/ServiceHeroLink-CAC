"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Building2,
  Users,
  Briefcase,
  Flag,
  ShieldCheck,
  AlertTriangle,
} from "lucide-react";

interface Stats {
  totalUsers: number;
  students: number;
  orgUsers: number;
  verifiedOrgs: number;
  pendingOrgs: number;
  rejectedOrgs: number;
  suspendedOrgs: number;
  activeOpps: number;
  draftOpps: number;
  openReports: number;
  recentUsers: { id: string; name: string; email: string; role: string; createdAt: string }[];
  pendingVerifications: {
    id: string;
    submittedAt: string;
    organization: { id: string; name: string; slug: string; city?: string };
  }[];
}

export default function AdminDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
    if (status === "authenticated" && session?.user?.role !== "ADMIN") {
      router.push("/");
    }
  }, [status, session, router]);

  useEffect(() => {
    if (session?.user?.role !== "ADMIN") return;
    fetch("/api/admin/stats")
      .then(async (r) => {
        if (!r.ok) throw new Error("Forbidden");
        return r.json();
      })
      .then(setStats)
      .catch(() => setError("Unable to load admin stats"));
  }, [session]);

  if (status === "loading" || !stats) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 p-8">
        {error || "Loading admin dashboard..."}
      </div>
    );
  }

  const cards = [
    { label: "Total users", value: stats.totalUsers, icon: Users },
    { label: "Volunteers", value: stats.students, icon: Users },
    { label: "Org accounts", value: stats.orgUsers, icon: Building2 },
    { label: "Verified orgs", value: stats.verifiedOrgs, icon: ShieldCheck },
    { label: "Pending review", value: stats.pendingOrgs, icon: AlertTriangle },
    { label: "Suspended", value: stats.suspendedOrgs, icon: AlertTriangle },
    { label: "Active opportunities", value: stats.activeOpps, icon: Briefcase },
    { label: "Open reports", value: stats.openReports, icon: Flag },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="flex">
        <aside className="hidden w-56 shrink-0 border-r border-slate-800 bg-slate-900 p-4 md:block min-h-screen">
          <p className="mb-6 text-sm font-bold tracking-wide text-brand-400">
            SERVEPATH ADMIN
          </p>
          <nav className="flex flex-col gap-1 text-sm">
            {[
              ["/admin", "Dashboard"],
              ["/admin/organizations", "Organizations"],
              ["/admin/verification", "Verification queue"],
              ["/admin/reports", "Reports"],
              ["/admin/users", "Users"],
              ["/admin/opportunities", "Opportunities"],
              ["/admin/audit-log", "Audit log"],
            ].map(([href, label]) => (
              <Link
                key={href}
                href={href}
                className="rounded-lg px-3 py-2 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                {label}
              </Link>
            ))}
            <Link href="/" className="mt-6 rounded-lg px-3 py-2 text-slate-500 hover:text-slate-300">
              ← Back to site
            </Link>
          </nav>
        </aside>

        <main className="flex-1 p-6 sm:p-8">
          <h1 className="text-2xl font-bold">Admin Control Center</h1>
          <p className="mt-1 text-slate-400">Live platform metrics from the database</p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((c) => (
              <div
                key={c.label}
                className="rounded-xl border border-slate-800 bg-slate-900 p-4"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-400">{c.label}</p>
                  <c.icon className="h-4 w-4 text-slate-500" aria-hidden="true" />
                </div>
                <p className="mt-2 text-3xl font-bold">{c.value}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-semibold">Verification queue</h2>
                <Link href="/admin/verification" className="text-sm text-brand-400">
                  View all
                </Link>
              </div>
              {stats.pendingVerifications.length === 0 ? (
                <p className="text-sm text-slate-500">No pending verifications</p>
              ) : (
                <ul className="space-y-3">
                  {stats.pendingVerifications.map((v) => (
                    <li key={v.id} className="flex justify-between text-sm">
                      <span>
                        {v.organization.name}
                        {v.organization.city && (
                          <span className="text-slate-500"> · {v.organization.city}</span>
                        )}
                      </span>
                      <Link
                        href={`/admin/organizations?id=${v.organization.id}`}
                        className="text-brand-400 hover:underline"
                      >
                        Review
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-xl border border-slate-800 bg-slate-900 p-5">
              <h2 className="mb-4 font-semibold">Recent registrations</h2>
              <ul className="space-y-3">
                {stats.recentUsers.map((u) => (
                  <li key={u.id} className="flex justify-between text-sm">
                    <span>
                      {u.name}{" "}
                      <span className="text-slate-500">({u.role})</span>
                    </span>
                    <span className="text-slate-500">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/admin/organizations?status=PENDING"
              className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-500"
            >
              Review organizations ({stats.pendingOrgs})
            </Link>
            <Link
              href="/admin/reports"
              className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-600"
            >
              Review reports ({stats.openReports})
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
