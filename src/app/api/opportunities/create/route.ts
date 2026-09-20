import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCoordsFromZip } from "@/lib/matching";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.organizationId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const coords = body.zipCode ? getCoordsFromZip(body.zipCode) : null;

    // Ensure categories and skills exist
    const categoryIds: string[] = [];
    for (const name of body.categories || []) {
      let cat = await prisma.category.findUnique({ where: { name } });
      if (!cat) cat = await prisma.category.create({ data: { name } });
      categoryIds.push(cat.id);
    }

    const skillData: { skillId: string; isRequired: boolean }[] = [];
    for (const s of body.skills || []) {
      let skill = await prisma.skill.findUnique({ where: { name: s.name } });
      if (!skill) skill = await prisma.skill.create({ data: { name: s.name } });
      skillData.push({ skillId: skill.id, isRequired: !!s.required });
    }

    const opp = await prisma.volunteerOpportunity.create({
      data: {
        organizationId: session.user.organizationId,
        title: body.title,
        description: body.description,
        requirements: body.requirements || null,
        city: body.city || null,
        state: body.state || null,
        zipCode: body.zipCode || null,
        latitude: coords?.lat || null,
        longitude: coords?.lng || null,
        startDate: body.startDate ? new Date(body.startDate) : null,
        startTime: body.startTime || null,
        endTime: body.endTime || null,
        daysOfWeek: body.daysOfWeek
          ? JSON.stringify(body.daysOfWeek)
          : null,
        spotsAvailable: body.spotsAvailable || 10,
        minAge: body.minAge || null,
        maxAge: body.maxAge || null,
        applicationQuestions: body.applicationQuestions
          ? JSON.stringify(body.applicationQuestions)
          : null,
        categories: {
          create: categoryIds.map((id) => ({ categoryId: id })),
        },
        requiredSkills: {
          create: skillData,
        },
      },
    });

    return NextResponse.json(opp);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create" }, { status: 500 });
  }
}
