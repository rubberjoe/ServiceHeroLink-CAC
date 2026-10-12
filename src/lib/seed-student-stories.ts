import { prisma } from "@/lib/prisma";
import { seedDemoStudents } from "@/lib/seed-demo-students";
import { STORIES, STORY_MARKER, signupShiftHours, type StorySignup } from "@/lib/student-stories";

const DAY_INDEX = { Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6 } as const;

/** The `weeksAgo`-th most recent past `day` (0 = the last one before today) */
function pastDate(day: StorySignup["day"], weeksAgo: number) {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  const back = ((d.getUTCDay() - DAY_INDEX[day] + 7) % 7) || 7;
  d.setUTCDate(d.getUTCDate() - back - weeksAgo * 7);
  return d;
}

/**
 * Signs the story students up for their opportunities and records their completed
 * shifts + verified hours. Additive and idempotent: a signup that already has story
 * shifts is skipped. Creates the demo student accounts first if they don't exist.
 */
export async function seedStudentStories() {
  const students = await seedDemoStudents();
  let signups = 0;
  let shifts = 0;
  const missing: string[] = [];

  for (const story of STORIES) {
    const email = `${story.name.toLowerCase()}@student.edu`;
    const profile = await prisma.studentProfile.findFirst({ where: { user: { email } } });
    if (!profile) {
      missing.push(`student ${email}`);
      continue;
    }

    for (const s of story.signups) {
      const opp = await prisma.volunteerOpportunity.findFirst({
        where: { title: s.title, organization: { name: s.org } },
      });
      if (!opp) {
        missing.push(`${s.org} — ${s.title}`);
        continue;
      }

      await prisma.application.upsert({
        where: { studentId_opportunityId: { studentId: profile.id, opportunityId: opp.id } },
        create: {
          studentId: profile.id,
          opportunityId: opp.id,
          status: "COMPLETED",
          message: `${STORY_MARKER} ${s.role}`,
        },
        update: { status: "COMPLETED" },
      });

      const already = await prisma.shiftAssignment.count({
        where: { studentId: profile.id, notes: { startsWith: STORY_MARKER }, shift: { opportunityId: opp.id } },
      });
      if (already > 0) continue;
      signups++;

      const hours = signupShiftHours(s);
      for (let i = 0; i < s.shifts; i++) {
        const date = pastDate(s.day, i);
        const shift = await prisma.shift.create({
          data: {
            opportunityId: opp.id,
            title: "Volunteer shift",
            date,
            startTime: s.start,
            endTime: s.end,
            status: "COMPLETED",
            description: `${STORY_MARKER} Past shift recorded for the demo student stories.`,
            roles: { create: { name: "Volunteer", capacity: 1 } },
          },
          include: { roles: true },
        });
        await prisma.shiftAssignment.create({
          data: {
            shiftId: shift.id,
            roleId: shift.roles[0].id,
            studentId: profile.id,
            status: "COMPLETED",
            notes: `${STORY_MARKER} ${s.role}`,
          },
        });
        await prisma.volunteerHour.create({
          data: {
            studentId: profile.id,
            opportunityId: opp.id,
            hours,
            date,
            notes: `${STORY_MARKER} ${s.role}`,
            verified: true,
          },
        });
        shifts++;
      }
      await prisma.studentProfile.update({
        where: { id: profile.id },
        data: { totalHours: { increment: hours * s.shifts } },
      });
    }
  }

  return { students, signups, shifts, missing };
}
