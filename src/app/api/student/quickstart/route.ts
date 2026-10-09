import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCoordsFromZip } from "@/lib/matching";
import { TIMES } from "@/lib/causes";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const id = session?.user?.studentProfileId;
  if (!id) return NextResponse.json({ error: "Students only" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const list = (x: unknown) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string").slice(0, 20) : []);
  const interests = list(b.interests);
  const days = list(b.days);
  const travel = Math.min(50, Math.max(1, Number(b.travel) || 15));
  // Optional extras filled in by "Tell us about yourself"
  const age = Number.isInteger(b.age) && b.age >= 10 && b.age <= 100 ? b.age : undefined;
  const zipCode = typeof b.zipCode === "string" && /^\d{5}$/.test(b.zipCode) ? b.zipCode : undefined;
  const coords = zipCode ? getCoordsFromZip(zipCode) : null;
  const times = list(b.times).filter((t) => (TIMES as readonly string[]).includes(t));
  await prisma.studentProfile.update({
    where: { id },
    data: {
      interests: JSON.stringify(interests),
      preferredCategories: JSON.stringify(interests),
      availableDays: JSON.stringify(days),
      travelDistance: travel,
      ...(age ? { age } : {}),
      ...(zipCode ? { zipCode, ...(coords ? { latitude: coords.lat, longitude: coords.lng } : {}) } : {}),
      ...(Array.isArray(b.skills) ? { skills: JSON.stringify(list(b.skills)) } : {}),
      ...(times.length && days.length ? { availableTimes: JSON.stringify(Object.fromEntries(days.map((d) => [d, times]))) } : {}),
    },
  });
  return NextResponse.json({ ok: true });
}
