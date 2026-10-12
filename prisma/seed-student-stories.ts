/**
 * Signs the demo students up for the opportunities in their stories (see
 * src/lib/student-stories.ts) and records their completed shifts and hours.
 * Run after the DuPage demo seed:
 *   npm run db:seed:stories
 * Safe to re-run; it never deletes anything.
 */
import { prisma } from "../src/lib/prisma";
import { seedStudentStories } from "../src/lib/seed-student-stories";

seedStudentStories()
  .then((r) => {
    console.log(`Demo students: ${r.students.created} created, ${r.students.skipped} already existed.`);
    console.log(`Story signups: ${r.signups} new, ${r.shifts} completed shifts recorded.`);
    if (r.missing.length) console.warn("Not found (run npm run db:seed:demo first?):\n  " + r.missing.join("\n  "));
  })
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
