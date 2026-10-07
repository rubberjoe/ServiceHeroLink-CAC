import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function hoursBetween(start: string, end: string) {
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const mins = eh * 60 + em - (sh * 60 + sm);
  return mins > 0 ? Math.round((mins / 60) * 100) / 100 : 0;
}

// Completed shifts for the signed-in student, with total volunteer hours.
export async function GET() {
  const session = await getServerSession(authOptions);
  const studentId = session?.user?.studentProfileId;
  if (!studentId) {
    return NextResponse.json({ error: "Students only" }, { status: 401 });
  }

  const rows = await prisma.shiftAssignment.findMany({
    where: { studentId, status: "COMPLETED" },
    include: {
      shift: {
        include: { opportunity: { include: { organization: { select: { name: true } } } } },
      },
    },
  });

  const items = rows
    .map((r) => ({
      id: r.id,
      date: r.shift.date,
      organization: r.shift.opportunity.organization.name,
      opportunity: r.shift.opportunity.title,
      shift: r.shift.title,
      hours: hoursBetween(r.shift.startTime, r.shift.endTime),
    }))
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
  return NextResponse.json({ items, totalHours, badges, streakWeeks });
}
