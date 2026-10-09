import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { profileFromText } from "@/lib/profile-from-text";

// Reads a student's own description and suggests profile fields. Nothing is saved here;
// the student reviews the suggestions and saves them through /api/student/quickstart.
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.studentProfileId) return NextResponse.json({ error: "Students only" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const text = typeof b.text === "string" ? b.text.trim().slice(0, 800) : "";
  if (text.length < 8) return NextResponse.json({ error: "Tell us a little more about yourself." }, { status: 400 });

  const [categories, skills] = await Promise.all([
    prisma.category.findMany({ select: { name: true }, orderBy: { name: "asc" } }),
    prisma.skill.findMany({ select: { name: true }, orderBy: { name: "asc" } }),
  ]);
  const profile = await profileFromText(
    text,
    categories.map((c) => c.name),
    skills.map((s) => s.name)
  );
  return NextResponse.json(profile);
}
