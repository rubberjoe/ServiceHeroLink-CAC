import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  requireOrgPermission,
  sanitizeText,
  isSafeImageUrl,
} from "@/lib/permissions";
import { getCoordsFromZip } from "@/lib/matching";
import { DEMO_STATUS, isDemoEmail } from "@/lib/demo";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Derive organization from session — NEVER trust client organizationId
    let organizationId = (session.user as any).organizationId as string | undefined;

    if (!organizationId) {
      const membership = await prisma.organizationMember.findFirst({
        where: { userId: session.user.id },
      });
      organizationId = membership?.organizationId;
    }

    if (!organizationId) {
      const org = await prisma.organization.findFirst({
        where: { userId: session.user.id },
      });
      organizationId = org?.id;
    }

    if (!organizationId) {
      return NextResponse.json(
        { error: "No organization associated with this account" },
        { status: 403 }
      );
    }

    const perm = await requireOrgPermission(session.user.id, organizationId, "EDITOR");
    if (perm.error) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (perm.org?.verificationStatus === "SUSPENDED") {
      return NextResponse.json(
        { error: "Organization is suspended and cannot create opportunities" },
        { status: 403 }
      );
    }

    const body = await req.json();
    if (!body.title || !body.description) {
      return NextResponse.json({ error: "Title and description required" }, { status: 400 });
    }

    const coords = body.zipCode ? getCoordsFromZip(body.zipCode) : null;

    const categoryIds: string[] = [];
    for (const name of body.categories || []) {
      const n = sanitizeText(name, 50);
      let cat = await prisma.category.findUnique({ where: { name: n } });
      if (!cat) cat = await prisma.category.create({ data: { name: n } });
      categoryIds.push(cat.id);
    }

    const skillData: { skillId: string; isRequired: boolean }[] = [];
    for (const s of body.skills || []) {
      const skillName = sanitizeText(s.name || s, 50);
      let skill = await prisma.skill.findUnique({ where: { name: skillName } });
      if (!skill) skill = await prisma.skill.create({ data: { name: skillName } });
      skillData.push({ skillId: skill.id, isRequired: !!s.required });
    }

    const coverImageUrl = isSafeImageUrl(body.coverImageUrl) ? body.coverImageUrl : null;
    const galleryUrls = Array.isArray(body.galleryUrls)
      ? body.galleryUrls.filter(isSafeImageUrl).slice(0, 8)
      : [];

    const opp = await prisma.volunteerOpportunity.create({
      data: {
        organizationId,
        title: sanitizeText(body.title, 200),
        description: sanitizeText(body.description, 10000),
        requirements: body.requirements ? sanitizeText(body.requirements, 5000) : null,
        coverImageUrl,
        galleryUrls: galleryUrls.length ? JSON.stringify(galleryUrls) : null,
        city: body.city ? sanitizeText(body.city, 100) : null,
        state: body.state ? sanitizeText(body.state, 50) : null,
        zipCode: body.zipCode ? sanitizeText(body.zipCode, 10) : null,
        latitude: coords?.lat || null,
        longitude: coords?.lng || null,
        startDate: body.startDate ? new Date(body.startDate) : null,
        startTime: body.startTime || null,
        endTime: body.endTime || null,
        daysOfWeek: body.daysOfWeek ? JSON.stringify(body.daysOfWeek) : null,
        spotsAvailable: Math.min(500, Math.max(1, body.spotsAvailable || 10)),
        minAge: body.minAge ?? null,
        maxAge: body.maxAge ?? null,
        // Demo listings stay inside the demo sandbox
        status: isDemoEmail(session.user.email) ? DEMO_STATUS : body.status === "DRAFT" ? "DRAFT" : "OPEN",
        applicationQuestions: body.applicationQuestions
          ? JSON.stringify((body.applicationQuestions as string[]).map((q) => sanitizeText(q, 300)).slice(0, 10))
          : null,
        categories: { create: categoryIds.map((id) => ({ categoryId: id })) },
        requiredSkills: { create: skillData },
      },
    });

    return NextResponse.json(opp);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create" }, { status: 500 });
  }
}
