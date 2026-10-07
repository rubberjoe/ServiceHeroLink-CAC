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
  return NextResponse.json({ items, totalHours });
}
