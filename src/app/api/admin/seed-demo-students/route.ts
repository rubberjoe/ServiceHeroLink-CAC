import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/permissions";
import { seedStudentStories } from "@/lib/seed-student-stories";

export const maxDuration = 60;

// Admin-only, additive: creates demo students, registers them for matching opportunities,
// and records the shifts behind the student stories on /stories.
export async function POST() {
  const auth = await requireAdmin();
  if (auth.error) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }
  try {
    const { students, ...stories } = await seedStudentStories();
    return NextResponse.json({ ok: true, ...students, stories });
  } catch (e) {
    console.error("seed-demo-students failed", e);
    return NextResponse.json({ error: "Failed — see server logs." }, { status: 500 });
  }
}
