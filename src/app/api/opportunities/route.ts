import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { calculateMatch, getCoordsFromZip, haversineDistance } from "@/lib/matching";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(req.url);

    const q = searchParams.get("q") || "";
    const category = searchParams.get("category");
    const day = searchParams.get("day");
    const minAge = searchParams.get("minAge");
    const sort = searchParams.get("sort") || "match";
    const maxDistance = searchParams.get("maxDistance");
    const discover = searchParams.get("discover") === "1";

    const opportunities = await prisma.volunteerOpportunity.findMany({
      where: {
        status: "OPEN",
        ...(q
          ? {
              OR: [
                { title: { contains: q } },
                { description: { contains: q } },
                { city: { contains: q } },
                { organization: { name: { contains: q } } },
              ],
            }
          : {}),
        ...(category
          ? {
              categories: {
                some: { category: { name: category } },
              },
            }
          : {}),
      },
      include: {
        organization: true,
        categories: { include: { category: true } },
        requiredSkills: { include: { skill: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    let studentProfile = null;
    if (session?.user?.studentProfileId) {
      studentProfile = await prisma.studentProfile.findUnique({
        where: { id: session.user.studentProfileId },
      });
    }

    // Discover learns from swipes: causes you saved or applied to rank higher, ones you skip rank lower
    const hidden = new Set<string>();
    const affinity = new Map<string, number>();
    if (discover && studentProfile) {
      const [saved, applied, skipped] = await Promise.all([
        prisma.savedOpportunity.findMany({ where: { studentId: studentProfile.id }, select: { opportunity: { select: { categories: { select: { categoryId: true } } } } } }),
        prisma.application.findMany({ where: { studentId: studentProfile.id }, select: { opportunityId: true, opportunity: { select: { categories: { select: { categoryId: true } } } } } }),
        prisma.opportunitySkip.findMany({ where: { studentId: studentProfile.id }, select: { opportunityId: true, opportunity: { select: { categories: { select: { categoryId: true } } } } } }),
      ]);
      const bump = (cats: { categoryId: string }[], by: number) => cats.forEach((c) => affinity.set(c.categoryId, (affinity.get(c.categoryId) ?? 0) + by));
      saved.forEach((s) => bump(s.opportunity.categories, 2));
      applied.forEach((a) => { bump(a.opportunity.categories, 3); hidden.add(a.opportunityId); });
      skipped.forEach((s) => { bump(s.opportunity.categories, -1); hidden.add(s.opportunityId); });
    }

    const now = new Date();
    now.setHours(0, 0, 0, 0);

    // Hide opportunities whose end (or start) date is in the past
    const activeOpps = opportunities.filter((opp) => {
      const d = opp.endDate || opp.startDate;
      if (!d) return true;
      const end = new Date(d);
      end.setHours(23, 59, 59, 999);
      return end >= now;
    });

    let results = activeOpps.map((opp) => {
      let matchScore: number | null = null;
      let matchReasons: string[] = [];
      let matchBreakdown: { label: string; earned: number; weight: number }[] = [];
      let distance: number | null = null;

      if (studentProfile) {
        const match = calculateMatch(studentProfile, opp);
        matchScore = match.score;
        matchReasons = match.reasons;
        matchBreakdown = match.breakdown ?? [];

        if (!opp.isRemote && studentProfile.zipCode && opp.zipCode) {
          const sCoords =
            studentProfile.latitude && studentProfile.longitude
              ? { lat: studentProfile.latitude, lng: studentProfile.longitude }
              : getCoordsFromZip(studentProfile.zipCode);
          const oCoords =
            opp.latitude && opp.longitude
              ? { lat: opp.latitude, lng: opp.longitude }
              : getCoordsFromZip(opp.zipCode);
          if (sCoords && oCoords) {
            distance = haversineDistance(
              sCoords.lat,
              sCoords.lng,
              oCoords.lat,
              oCoords.lng
            );
          }
        }
      }

      if (hidden.has(opp.id)) return null;
      const boost = Math.max(-10, Math.min(12, opp.categories.reduce((n, c) => n + (affinity.get(c.categoryId) ?? 0), 0)));
      const rankScore = matchScore == null ? null : matchScore + boost;

      // Filter by day if requested
      if (day) {
        const days = opp.daysOfWeek ? JSON.parse(opp.daysOfWeek) : [];
        if (!days.map((d: string) => d.toLowerCase()).includes(day.toLowerCase())) {
          return null;
        }
      }

      // Filter by max distance
      if (maxDistance && distance != null && distance > parseFloat(maxDistance)) {
        return null;
      }

      return {
        id: opp.id,
        title: opp.title,
        description: opp.description,
        organizationName: opp.organization.name,
        organization: { name: opp.organization.name },
        organizationSlug: (opp.organization as any).slug,
        verificationStatus: (opp.organization as any).verificationStatus,
        organizationId: opp.organizationId,
        city: opp.city,
        state: opp.state,
        zipCode: opp.zipCode,
        latitude: opp.latitude,
        longitude: opp.longitude,
        startDate: opp.startDate,
        endDate: opp.endDate,
        startTime: opp.startTime,
        endTime: opp.endTime,
        daysOfWeek: opp.daysOfWeek ? JSON.parse(opp.daysOfWeek) : [],
        spotsAvailable: opp.spotsAvailable,
        spotsFilled: opp.spotsFilled,
        minAge: opp.minAge,
        maxAge: opp.maxAge,
        isRemote: opp.isRemote,
        categories: opp.categories.map((c) => c.category.name),
        skills: opp.requiredSkills.map((s) => ({
          name: s.skill.name,
          required: s.isRequired,
        })),
        matchScore,
        matchReasons,
        matchBreakdown,
        rankScore,
        distance,
        createdAt: opp.createdAt,
      };
    });

    results = results.filter(Boolean) as typeof results;

    // Sort
    if (sort === "match") {
      results.sort((a, b) => (b!.rankScore ?? b!.matchScore ?? 0) - (a!.rankScore ?? a!.matchScore ?? 0));
    } else if (sort === "distance") {
      results.sort((a, b) => (a!.distance || 999) - (b!.distance || 999));
    } else if (sort === "date") {
      results.sort(
        (a, b) =>
          new Date(a!.startDate || 0).getTime() -
          new Date(b!.startDate || 0).getTime()
      );
    } else if (sort === "newest") {
      results.sort(
        (a, b) =>
          new Date(b!.createdAt).getTime() - new Date(a!.createdAt).getTime()
      );
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error("Opportunities error:", error);
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}
