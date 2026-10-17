import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getCoordsFromZip } from "@/lib/matching";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.studentProfileId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const profile = await prisma.studentProfile.findUnique({
    where: { id: session.user.studentProfileId },
    include: { user: { select: { name: true, email: true } } },
  });

  if (!profile) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // recordToken is a secret link; the student fetches it from /api/student/record-link instead
  const { recordToken: _token, ...safe } = profile;
  return NextResponse.json({
    ...safe,
    interests: profile.interests ? JSON.parse(profile.interests) : [],
    skills: profile.skills ? JSON.parse(profile.skills) : [],
    preferredCategories: profile.preferredCategories
      ? JSON.parse(profile.preferredCategories)
      : [],
    availableDays: profile.availableDays ? JSON.parse(profile.availableDays) : [],
    availableTimes: profile.availableTimes
      ? JSON.parse(profile.availableTimes)
      : {},
    name: profile.user.name,
    email: profile.user.email,
  });
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.studentProfileId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const coords = body.zipCode ? getCoordsFromZip(body.zipCode) : null;

  const profile = await prisma.studentProfile.update({
    where: { id: session.user.studentProfileId },
    data: {
      age: body.age ?? undefined,
      zipCode: body.zipCode ?? undefined,
      city: body.city ?? undefined,
      state: body.state ?? undefined,
      latitude: coords?.lat ?? undefined,
      longitude: coords?.lng ?? undefined,
      travelDistance: body.travelDistance ?? undefined,
      bio: body.bio ?? undefined,
      interests: body.interests ? JSON.stringify(body.interests) : undefined,
      skills: body.skills ? JSON.stringify(body.skills) : undefined,
      preferredCategories: body.preferredCategories
        ? JSON.stringify(body.preferredCategories)
        : undefined,
      availableDays: body.availableDays
        ? JSON.stringify(body.availableDays)
        : undefined,
      availableTimes: body.availableTimes
        ? JSON.stringify(body.availableTimes)
        : undefined,
      school: typeof body.school === "string" ? body.school.trim().slice(0, 80) || null : undefined,
      leaderboardOptIn: typeof body.leaderboardOptIn === "boolean" ? body.leaderboardOptIn : undefined,
      urgentAlerts: typeof body.urgentAlerts === "boolean" ? body.urgentAlerts : undefined,
    },
  });

  if (body.name) {
    await prisma.user.update({
      where: { id: session.user.id },
      data: { name: body.name },
    });
  }

  return NextResponse.json(profile);
}
