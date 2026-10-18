import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { balance, roundHours, splitHours, type SkillHours } from "@/lib/growth";
import { cleanGoalSkills, parseSkillTags } from "@/lib/skills";

function hoursBetween(start: string, end: string) {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const mins = eh * 60 + em - (sh * 60 + sm);
  return mins > 0 ? Math.round((mins / 60) * 100) / 100 : 0;
}

// Verified hours for the signed-in student (completed shifts + hours an organization logged),
// with totals, badges, and the skill balance across the 8 career skills.
export async function GET() {
  const session = await getServerSession(authOptions);
  const studentId = session?.user?.studentProfileId;
  if (!studentId) {
    return NextResponse.json({ error: "Students only" }, { status: 401 });
  }

  const oppInclude = { organization: { select: { name: true } } } as const;
  const [rows, logged, profile, ownPlans] = await Promise.all([
    prisma.shiftAssignment.findMany({
      where: { studentId, status: "COMPLETED" },
      include: { shift: { include: { opportunity: { include: oppInclude } } } },
    }),
    prisma.volunteerHour.findMany({ where: { studentId, verified: true }, include: { opportunity: { include: oppInclude } } }),
    prisma.studentProfile.findUnique({ where: { id: studentId }, select: { goalSkills: true } }),
    // The student's own plans (flyers they found): shown separately, never counted as verified
    prisma.personalPlan.aggregate({ where: { studentId, status: "DONE" }, _sum: { hours: true } }),
  ]);

  const items = [
    ...rows.map((r) => ({
      id: r.id,
      date: r.shift.date,
      organization: r.shift.opportunity.organization.name,
      opportunity: r.shift.opportunity.title,
      shift: r.shift.title,
      hours: hoursBetween(r.shift.startTime, r.shift.endTime),
      tags: parseSkillTags(r.shift.opportunity.skillTags),
    })),
    ...logged.map((h) => ({
      id: h.id,
      date: h.date,
      organization: h.opportunity.organization.name,
      opportunity: h.opportunity.title,
      shift: "Hours logged by the organization",
      hours: Math.round(h.hours * 100) / 100,
      tags: parseSkillTags(h.opportunity.skillTags),
    })),
  ]
    .filter((i) => i.hours > 0)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const totalHours = Math.round(items.reduce((n, i) => n + i.hours, 0) * 100) / 100;
  const orgCount = new Set(items.map((i) => i.organization)).size;
  const weeks = new Set<number>(items.map((i) => Math.floor(new Date(i.date).getTime() / 604800000)));
  let streakWeeks = 0;
  for (let w = Math.max(0, ...Array.from(weeks)); weeks.has(w); w--) streakWeeks++;
  const badges = [
    { name: "First Shift", earned: items.length >= 1 },
    { name: "2 Hours", earned: totalHours >= 2 },
    { name: "5 Hours", earned: totalHours >= 5 },
    { name: "10 Hours", earned: totalHours >= 10 },
    { name: "20 Hours", earned: totalHours >= 20 },
    { name: "50 Hours", earned: totalHours >= 50 },
    { name: "3 Organizations", earned: orgCount >= 3 },
    { name: "3-Week Streak", earned: streakWeeks >= 3 },
  ];

  // Each entry's hours are split across the skills its listing builds, by level
  const skillHours: SkillHours = {};
  for (const i of items) splitHours(i.hours, i.tags, skillHours);
  let goalSkills: string[] = [];
  try {
    goalSkills = cleanGoalSkills(JSON.parse(profile?.goalSkills || "[]"));
  } catch {}

  return NextResponse.json({
    items: items.map(({ tags, ...i }) => ({ ...i, skills: tags.map((t) => t.skill) })),
    totalHours,
    ownPlanHours: Math.round((ownPlans._sum.hours ?? 0) * 100) / 100,
    badges,
    streakWeeks,
    skillHours: roundHours(skillHours),
    balance: balance(skillHours),
    goalSkills,
  });
}
