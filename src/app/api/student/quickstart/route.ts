import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const id = session?.user?.studentProfileId;
  if (!id) return NextResponse.json({ error: "Students only" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const list = (x: unknown) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string").slice(0, 20) : []);
  const interests = list(b.interests);
  const days = list(b.days);
  const travel = Math.min(50, Math.max(1, Number(b.travel) || 15));
  await prisma.studentProfile.update({
    where: { id },
    data: {
      interests: JSON.stringify(interests),
      preferredCategories: JSON.stringify(interests),
      availableDays: JSON.stringify(days),
      travelDistance: travel,
    },
  });
  return NextResponse.json({ ok: true });
}
