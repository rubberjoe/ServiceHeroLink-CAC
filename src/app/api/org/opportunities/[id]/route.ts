import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requireOrgPermission, writeAuditLog } from "@/lib/permissions";
import { parseFlags } from "@/lib/safety";

/**
 * Lets an organization close, reopen or publish its own listing.
 * A listing the safety check flagged goes back to the admin review queue instead of
 * going live, and an organization can never approve or un-remove a listing itself.
 */
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const opp = await prisma.volunteerOpportunity.findUnique({
    where: { id: params.id },
    select: { id: true, organizationId: true, status: true, safetyFlags: true },
  });
  if (!opp) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const perm = await requireOrgPermission(session.user.id, opp.organizationId, "EDITOR");
  if ("error" in perm && perm.error) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { action } = (await req.json().catch(() => ({}))) as { action?: string };
  let status: string;
  if (action === "close" && (opp.status === "OPEN" || opp.status === "FILLED")) {
    status = "CLOSED";
  } else if (action === "open" && (opp.status === "CLOSED" || opp.status === "DRAFT" || opp.status === "FILLED")) {
    status = parseFlags(opp.safetyFlags).length ? "PENDING_REVIEW" : "OPEN";
  } else {
    const why: Record<string, string> = {
      PENDING_REVIEW: "This listing is waiting for an admin's safety review.",
      REMOVED: "An admin removed this listing. Contact support if you think that's a mistake.",
      ARCHIVED: "This listing is archived.",
      OPEN: "This listing is already open.",
      CLOSED: "This listing is already closed.",
    };
    return NextResponse.json({ error: why[opp.status] ?? "That change isn't possible for this listing." }, { status: 400 });
  }

  await prisma.volunteerOpportunity.update({ where: { id: opp.id }, data: { status } });
  await writeAuditLog({
    actorId: session.user.id,
    action: status === "CLOSED" ? "OPPORTUNITY_CLOSED" : "OPPORTUNITY_OPENED",
    targetType: "OPPORTUNITY",
    targetId: opp.id,
    metadata: { from: opp.status, to: status },
  }).catch(() => {});

  return NextResponse.json({ status });
}
