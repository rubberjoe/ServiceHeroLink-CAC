import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCoordsFromZip } from "@/lib/matching";
import { TIMES, canonicalCauses } from "@/lib/causes";
import { cleanGoalSkills } from "@/lib/skills";
import { embedProfile } from "@/lib/embeddings";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  const id = session?.user?.studentProfileId;
  if (!id) return NextResponse.json({ error: "Students only" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const list = (x: unknown) => (Array.isArray(x) ? x.filter((v): v is string => typeof v === "string").slice(0, 20) : []);
  const interests = canonicalCauses(list(b.interests));
  const days = list(b.days);
  const travel = Math.min(50, Math.max(1, Number(b.travel) || 15));
  // Optional extras filled in by "Tell us about yourself"
  const age = Number.isInteger(b.age) && b.age >= 10 && b.age <= 100 ? b.age : undefined;
  const zipCode = typeof b.zipCode === "string" && /^\d{5}$/.test(b.zipCode) ? b.zipCode : undefined;
  const coords = zipCode ? getCoordsFromZip(zipCode) : null;
  const times = list(b.times).filter((t) => (TIMES as readonly string[]).includes(t));
  const goalSkills = cleanGoalSkills(b.goalSkills);
  // What they wrote about themselves becomes their bio (if they don't have one) so meaning-based matching can use it
  const about = typeof b.about === "string" ? b.about.trim().slice(0, 800) : "";
  const current = about ? await prisma.studentProfile.findUnique({ where: { id }, select: { bio: true } }) : null;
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
      ...(goalSkills.length ? { goalSkills: JSON.stringify(goalSkills) } : {}),
      ...(about && !current?.bio?.replace(/\[DEMO SEED\][^]*/, "").trim() ? { bio: about } : {}),
    },
  });
  await embedProfile(id).catch((err) => console.error("Profile embedding failed:", err));
  return NextResponse.json({ ok: true });
}
