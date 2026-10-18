import { prisma } from "@/lib/prisma";
import { canonicalCause, canonicalCauses } from "@/lib/causes";

/**
 * One-time, idempotent data fixes run on every deploy (scripts/db-deploy.ts).
 * They never delete a listing, organization or student.
 */

/**
 * Quick fix 1: the imported listings are real, but their visible text started with
 * "[DEMO SEED]", which made them look fake. Remove it from text people see. Where the data
 * came from stays recorded in the admin-only verification notes.
 */
export async function removeDemoMarkers() {
  const strip = (table: string, column: string) =>
    prisma.$executeRawUnsafe(
      `UPDATE "${table}" SET "${column}" = NULLIF(btrim(regexp_replace("${column}", '\\s*\\[DEMO SEED\\]\\s*', ' ', 'g')), '') WHERE "${column}" LIKE '%[DEMO SEED]%'`
    );
  const counts = await Promise.all([
    strip("VolunteerOpportunity", "description"),
    strip("VolunteerOpportunity", "requirements"),
    strip("Organization", "description"),
    strip("Category", "description"),
    strip("Skill", "description"),
    strip("StudentProfile", "bio"),
    strip("Application", "message"),
  ]);
  // A listing description is required; never leave one empty
  await prisma.$executeRawUnsafe(`UPDATE "VolunteerOpportunity" SET "description" = "title" WHERE "description" IS NULL`);
  return counts.reduce((a, b) => a + b, 0);
}

/**
 * Quick fix 3: merge category names that mean the same thing (Food Security → Food
 * Assistance, Arts → Arts & Culture, Sports/Recreation → Sports & Recreation, ...), so the
 * balance score and filters count one thing once.
 */
export async function canonicalizeCategories() {
  const cats = await prisma.category.findMany();
  let merged = 0;
  for (const cat of cats) {
    const target = canonicalCause(cat.name);
    if (target === cat.name) continue;
    const canon = await prisma.category.upsert({ where: { name: target }, update: {}, create: { name: target } });
    const links = await prisma.opportunityCategory.findMany({ where: { categoryId: cat.id } });
    for (const link of links) {
      const exists = await prisma.opportunityCategory.findUnique({
        where: { opportunityId_categoryId: { opportunityId: link.opportunityId, categoryId: canon.id } },
      });
      await prisma.opportunityCategory.delete({ where: { opportunityId_categoryId: { opportunityId: link.opportunityId, categoryId: cat.id } } });
      if (!exists) await prisma.opportunityCategory.create({ data: { opportunityId: link.opportunityId, categoryId: canon.id } });
    }
    await prisma.category.delete({ where: { id: cat.id } });
    merged++;
  }

  // Organization causes are stored as a JSON list of names. Imported ones also carried a
  // "DEMO_SEED" entry that showed up as a cause chip on organization pages; drop it.
  const orgs = await prisma.organization.findMany({ where: { causes: { not: null } }, select: { id: true, causes: true } });
  for (const o of orgs) {
    try {
      const list = JSON.parse(o.causes || "[]");
      if (!Array.isArray(list)) continue;
      const next = canonicalCauses(list.filter((x): x is string => typeof x === "string" && x !== "DEMO_SEED"));
      if (JSON.stringify(next) !== JSON.stringify(list)) {
        await prisma.organization.update({ where: { id: o.id }, data: { causes: JSON.stringify(next) } });
      }
    } catch {}
  }
  return merged;
}
