import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q") || "";
  const verifiedOnly = searchParams.get("verified") === "true";
  const city = searchParams.get("city") || "";
  const cause = searchParams.get("cause") || "";
  const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
  const take = 12;

  const where: Record<string, unknown> = {
    verificationStatus: { not: "SUSPENDED" },
  };

  if (verifiedOnly) where.verificationStatus = "VERIFIED";
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
      { mission: { contains: q } },
      { city: { contains: q } },
    ];
  }
  if (city) where.city = { contains: city };
  if (cause) where.causes = { contains: cause };

  const [items, total] = await Promise.all([
    prisma.organization.findMany({
      where,
      select: {
        id: true,
        slug: true,
        name: true,
        tagline: true,
        description: true,
        logoUrl: true,
        city: true,
        state: true,
        causes: true,
        verificationStatus: true,
        _count: {
          select: {
            opportunities: { where: { status: "OPEN" } },
          },
        },
      },
      orderBy: [{ verificationStatus: "asc" }, { name: "asc" }],
      skip: (page - 1) * take,
      take,
    }),
    prisma.organization.count({ where }),
  ]);

  return NextResponse.json({
    items: items.map((o) => ({
      ...o,
      causes: o.causes ? JSON.parse(o.causes) : [],
      activeOpportunities: o._count.opportunities,
    })),
    total,
    page,
    pages: Math.ceil(total / take),
  });
}
