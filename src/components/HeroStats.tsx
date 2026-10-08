import { prisma } from "@/lib/prisma";

/** Live numbers from the database. Renders nothing if the database is empty or unreachable. */
export async function HeroStats() {
  let orgs = 0;
  let opps = 0;
  let shifts = 0;
  try {
    [orgs, opps, shifts] = await Promise.all([
      prisma.organization.count({ where: { verificationStatus: { not: "SUSPENDED" } } }),
      prisma.volunteerOpportunity.count({ where: { status: "OPEN" } }),
      prisma.shiftAssignment.count({ where: { status: "COMPLETED" } }),
    ]);
  } catch {
    return null;
  }
  if (orgs === 0 && opps === 0) return null;
  const items: [number, string][] = [[orgs, "organizations"], [opps, "open opportunities"], [shifts, "shifts completed"]];
  return (
    <dl className="fade-up flex flex-wrap gap-x-10 gap-y-3 border-t border-white/20 pt-6">
      {items.filter(([n]) => n > 0).map(([n, label]) => (
        <div key={label}>
          <dt className="text-sm text-white/70">{label}</dt>
          <dd className="text-3xl font-bold">{n.toLocaleString()}</dd>
        </div>
      ))}
    </dl>
  );
}
