import { redirect } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Navbar } from "@/components/Navbar";
import { OpportunityStatusButton } from "@/components/OpportunityStatusButton";
import { formatDate, stripDemoMarker } from "@/lib/utils";
import { FLAG_LABELS, type FlagType } from "@/lib/safety-flags";
import { parseFlags } from "@/lib/safety";
import { Plus } from "lucide-react";

export const dynamic = "force-dynamic";

const STATUS: Record<string, { label: string; tone: string }> = {
  OPEN: { label: "Open", tone: "bg-emerald-100 text-emerald-800" },
  PENDING_REVIEW: { label: "Waiting for safety review", tone: "bg-amber-100 text-amber-800" },
  DRAFT: { label: "Draft", tone: "bg-slate-100 text-slate-700" },
  FILLED: { label: "Filled", tone: "bg-sky-100 text-sky-800" },
  CLOSED: { label: "Closed", tone: "bg-slate-200 text-slate-700" },
  ARCHIVED: { label: "Archived", tone: "bg-slate-200 text-slate-600" },
  REMOVED: { label: "Removed by an admin", tone: "bg-rose-100 text-rose-800" },
};

const FILTERS = [
  { key: "all", label: "All" },
  { key: "OPEN", label: "Open" },
  { key: "PENDING_REVIEW", label: "In review" },
  { key: "DRAFT", label: "Drafts" },
  { key: "CLOSED", label: "Closed" },
];

export default async function OrgOpportunitiesPage({ searchParams }: { searchParams: { status?: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/login");
  if (session.user.role !== "ORGANIZATION" && session.user.role !== "ADMIN") redirect("/dashboard");
  const organizationId = session.user.organizationId;
  if (!organizationId) redirect("/org-dashboard");

  const opps = await prisma.volunteerOpportunity.findMany({
    where: { organizationId },
    select: {
      id: true,
      title: true,
      status: true,
      startDate: true,
      startTime: true,
      endTime: true,
      city: true,
      isRemote: true,
      spotsAvailable: true,
      spotsFilled: true,
      safetyFlags: true,
      _count: { select: { applications: true } },
      applications: { where: { status: { in: ["SUBMITTED", "REVIEWING"] } }, select: { id: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  const filter = FILTERS.some((f) => f.key === searchParams.status) ? searchParams.status! : "all";
  const shown = filter === "all" ? opps : opps.filter((o) => o.status === filter || (filter === "CLOSED" && ["CLOSED", "FILLED", "ARCHIVED"].includes(o.status)));
  const count = (key: string) => (key === "all" ? opps.length : opps.filter((o) => o.status === key || (key === "CLOSED" && ["CLOSED", "FILLED", "ARCHIVED"].includes(o.status))).length);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Your opportunities</h1>
            <p className="mt-1 text-slate-600">Open, close and check on every listing your organization has posted.</p>
          </div>
          <Link href="/org-dashboard/opportunities/new" className="btn-primary">
            <Plus className="mr-2 h-4 w-4" />
            New opportunity
          </Link>
        </div>

        <nav className="mb-5 flex flex-wrap gap-2" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <Link
              key={f.key}
              href={f.key === "all" ? "/org-dashboard/opportunities" : `/org-dashboard/opportunities?status=${f.key}`}
              className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                filter === f.key ? "bg-brand-600 text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {`${f.label} (${count(f.key)})`}
            </Link>
          ))}
        </nav>

        {shown.length === 0 ? (
          <div className="card py-12 text-center text-slate-500">
            {opps.length === 0 ? (
              <>
                No opportunities yet.{" "}
                <Link href="/org-dashboard/opportunities/new" className="font-medium text-brand-700 underline">
                  Post your first one
                </Link>
              </>
            ) : (
              "Nothing here with this status."
            )}
          </div>
        ) : (
          <ul className="space-y-3">
            {shown.map((o) => {
              const s = STATUS[o.status] ?? { label: o.status, tone: "bg-slate-100 text-slate-700" };
              const flags = o.status === "PENDING_REVIEW" ? parseFlags(o.safetyFlags) : [];
              return (
                <li key={o.id} className="card p-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link href={`/opportunities/${o.id}`} className="font-semibold text-slate-900 hover:text-brand-700">
                          {stripDemoMarker(o.title)}
                        </Link>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${s.tone}`}>{s.label}</span>
                      </div>
                      <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-slate-500">
                        {[
                          o.startDate ? formatDate(o.startDate) : "No date set",
                          o.startTime && o.endTime ? `${o.startTime}–${o.endTime}` : null,
                          o.isRemote ? "Remote" : o.city,
                          `${o.spotsFilled}/${o.spotsAvailable} spots filled`,
                          `${o._count.applications} ${o._count.applications === 1 ? "application" : "applications"}`,
                        ]
                          .filter(Boolean)
                          .map((part) => (
                            <span key={part}>{part}</span>
                          ))}
                      </p>
                      {o.applications.length > 0 && (
                        <p className="mt-1 text-sm font-medium text-amber-700">{`${o.applications.length} waiting for your review`}</p>
                      )}
                      {flags.length > 0 && (
                        <div className="mt-2 text-sm text-amber-800">
                          <p>An admin will look at this before students can see it.</p>
                          <ul className="mt-1 list-disc pl-5">
                            {flags.map((f, i) => (
                              <li key={i}>
                                <span>{FLAG_LABELS[f.type as FlagType] ?? f.type}</span>{" "}
                                <span data-no-translate>&ldquo;{f.evidence}&rdquo;</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Link href={`/org-dashboard/applications?opportunity=${o.id}`} className="btn-secondary text-sm">
                        Applications
                      </Link>
                      <OpportunityStatusButton id={o.id} status={o.status} />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
