import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { completedShifts, skillBadges, sumHours, weekStreak } from "@/lib/impact";

const WEEK = 7 * 86400000;

// Completed shifts for the signed-in student, with totals, streak, goal pace and badges.
export async function GET() {
  const session = await getServerSession(authOptions);
  const studentId = session?.user?.studentProfileId;
  if (!studentId) {
    return NextResponse.json({ error: "Students only" }, { status: 401 });
  }

  const [rows, profile, notes] = await Promise.all([
    completedShifts(studentId),
    prisma.studentProfile.findUnique({ where: { id: studentId }, select: { hourGoal: true, hourGoalLabel: true, hourGoalDue: true, recordToken: true } }),
    prisma.thankYouNote.findMany({ where: { studentId }, include: { organization: { select: { name: true } } }, orderBy: { createdAt: "desc" }, take: 20 }),
  ]);

  const items = rows.map((r) => ({ id: r.id, date: r.date, organization: r.organization, opportunity: r.opportunity, shift: r.shift, hours: r.hours }));
  const totalHours = sumHours(rows);
  const orgCount = new Set(rows.map((r) => r.orgId)).size;
  const streak = weekStreak(rows.map((r) => r.date));
  const badges = [
    { name: "First Shift", earned: items.length >= 1 },
    { name: "2 Hours", earned: totalHours >= 2 },
    { name: "5 Hours", earned: totalHours >= 5 },
    { name: "10 Hours", earned: totalHours >= 10 },
    { name: "20 Hours", earned: totalHours >= 20 },
    { name: "50 Hours", earned: totalHours >= 50 },
    { name: "3 Organizations", earned: orgCount >= 3 },
    { name: "3-Week Streak", earned: streak.longest >= 3 },
  ];

  // Pace from the last 8 weeks, used to project when the goal will be reached
  const recent = sumHours(rows.filter((r) => Date.now() - r.date.getTime() <= 8 * WEEK));
  const perWeek = Math.round((recent / 8) * 10) / 10;

  return NextResponse.json({
    items,
    totalHours,
    badges,
    streakWeeks: streak.current,
    longestStreak: streak.longest,
    activeThisWeek: streak.activeThisWeek,
    perWeek,
    goal: profile?.hourGoal ? { hours: profile.hourGoal, label: profile.hourGoalLabel, due: profile.hourGoalDue?.toISOString().slice(0, 10) ?? null } : null,
    skillBadges: skillBadges(rows),
    thankYous: notes.map((n) => ({ id: n.id, organization: n.organization.name, message: n.message, createdAt: n.createdAt })),
    hasRecordLink: !!profile?.recordToken,
  });
}

// Save the student's hour goal: { hours, label, due: "YYYY-MM-DD" | null }. hours = null clears it.
export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const studentId = session?.user?.studentProfileId;
  if (!studentId) return NextResponse.json({ error: "Students only" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const hours = b.hours == null ? null : Number(b.hours);
  if (hours != null && (!Number.isFinite(hours) || hours < 1 || hours > 5000)) {
    return NextResponse.json({ error: "Pick a goal between 1 and 5000 hours." }, { status: 400 });
  }
  const due = typeof b.due === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.due) ? new Date(`${b.due}T12:00:00Z`) : null;
  const label = typeof b.label === "string" ? b.label.trim().slice(0, 60) || null : null;
  await prisma.studentProfile.update({
    where: { id: studentId },
    data: { hourGoal: hours, hourGoalLabel: hours == null ? null : label, hourGoalDue: hours == null ? null : due },
  });
  return NextResponse.json({ ok: true });
}
