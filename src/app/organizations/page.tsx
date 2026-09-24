"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { VerifiedBadge } from "@/components/VerifiedBadge";
import { Search, Building2 } from "lucide-react";

export default function OrganizationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (verified) params.set("verified", "true");
    setLoading(true);
    fetch(`/api/organizations/search?${params}`)
      .then((r) => r.json())
      .then((d) => {
        setItems(d.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [q, verified]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
          Organizations
        </h1>
        <p className="mt-1 text-slate-600">
          Discover nonprofits and community groups looking for volunteers.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              className="input pl-10"
              placeholder="Search organizations..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={verified}
              onChange={(e) => setVerified(e.target.checked)}
            />
            Verified only
          </label>
        </div>

        {loading ? (
          <p className="py-16 text-center text-slate-500">Loading...</p>
        ) : items.length === 0 ? (
          <p className="py-16 text-center text-slate-500">No organizations found</p>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((o) => (
              <Link
                key={o.id}
                href={`/organizations/${o.slug}`}
                className="card flex flex-col p-5 transition hover:border-brand-200 hover:shadow-md"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-brand-50 text-brand-700">
                    {o.logoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={o.logoUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <Building2 className="h-6 w-6" aria-hidden="true" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold text-slate-900">{o.name}</h2>
                    <VerifiedBadge status={o.verificationStatus} />
                  </div>
                </div>
                {(o.tagline || o.description) && (
                  <p className="mt-3 line-clamp-2 text-sm text-slate-600">
                    {o.tagline || o.description}
                  </p>
                )}
                <div className="mt-auto flex items-center justify-between pt-4 text-xs text-slate-500">
                  <span>{[o.city, o.state].filter(Boolean).join(", ") || "Location TBD"}</span>
                  <span>{o.activeOpportunities} open roles</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
