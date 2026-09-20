import { StudentProfile, VolunteerOpportunity, Skill, Category } from "@prisma/client";

export interface MatchResult {
  score: number;
  reasons: string[];
}

interface OpportunityWithRelations extends VolunteerOpportunity {
  categories?: { category: Category }[];
  requiredSkills?: { skill: Skill; isRequired: boolean }[];
  organization?: { name: string };
}

function parseJsonArray(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function parseJsonObject(value: string | null | undefined): Record<string, string[]> {
  if (!value) return {};
  try {
    const parsed = JSON.parse(value);
    return typeof parsed === "object" && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

// Approximate lat/lon for common US ZIP prefixes (for demo distance calc)
const ZIP_COORDS: Record<string, { lat: number; lng: number; city: string; state: string }> = {
  "100": { lat: 40.7128, lng: -74.006, city: "New York", state: "NY" },
  "021": { lat: 42.3601, lng: -71.0589, city: "Boston", state: "MA" },
  "606": { lat: 41.8781, lng: -87.6298, city: "Chicago", state: "IL" },
  "900": { lat: 34.0522, lng: -118.2437, city: "Los Angeles", state: "CA" },
  "941": { lat: 37.7749, lng: -122.4194, city: "San Francisco", state: "CA" },
  "303": { lat: 33.749, lng: -84.388, city: "Atlanta", state: "GA" },
  "752": { lat: 32.7767, lng: -96.797, city: "Dallas", state: "TX" },
  "802": { lat: 39.7392, lng: -104.9903, city: "Denver", state: "CO" },
  "981": { lat: 47.6062, lng: -122.3321, city: "Seattle", state: "WA" },
  "331": { lat: 25.7617, lng: -80.1918, city: "Miami", state: "FL" },
  "191": { lat: 39.9526, lng: -75.1652, city: "Philadelphia", state: "PA" },
  "850": { lat: 33.4484, lng: -112.074, city: "Phoenix", state: "AZ" },
  "554": { lat: 44.9778, lng: -93.265, city: "Minneapolis", state: "MN" },
  "972": { lat: 45.5152, lng: -122.6784, city: "Portland", state: "OR" },
  "200": { lat: 38.9072, lng: -77.0369, city: "Washington", state: "DC" },
  "787": { lat: 30.2672, lng: -97.7431, city: "Austin", state: "TX" },
  "372": { lat: 36.1627, lng: -86.7816, city: "Nashville", state: "TN" },
  "482": { lat: 42.3314, lng: -83.0458, city: "Detroit", state: "MI" },
  "841": { lat: 40.7608, lng: -111.891, city: "Salt Lake City", state: "UT" },
  "701": { lat: 29.9511, lng: -90.0715, city: "New Orleans", state: "LA" },
};

export function getCoordsFromZip(zip: string | null | undefined): { lat: number; lng: number } | null {
  if (!zip || zip.length < 3) return null;
  const prefix = zip.substring(0, 3);
  const data = ZIP_COORDS[prefix];
  if (data) return { lat: data.lat, lng: data.lng };
  // Fallback approximate based on first digit
  const first = zip[0];
  const fallbacks: Record<string, { lat: number; lng: number }> = {
    "0": { lat: 42.0, lng: -71.0 },
    "1": { lat: 40.7, lng: -74.0 },
    "2": { lat: 38.9, lng: -77.0 },
    "3": { lat: 33.7, lng: -84.4 },
    "4": { lat: 41.5, lng: -81.7 },
    "5": { lat: 44.9, lng: -93.2 },
    "6": { lat: 41.8, lng: -87.6 },
    "7": { lat: 32.7, lng: -96.8 },
    "8": { lat: 39.7, lng: -104.9 },
    "9": { lat: 34.0, lng: -118.2 },
  };
  return fallbacks[first] || { lat: 39.8, lng: -98.5 }; // geographic center of US
}

export function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 3958.8; // Earth radius in miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export function calculateMatch(
  student: StudentProfile,
  opportunity: OpportunityWithRelations
): MatchResult {
  const reasons: string[] = [];
  let totalWeight = 0;
  let earnedScore = 0;

  // 1. Interests / Categories (weight: 25)
  const studentInterests = parseJsonArray(student.interests).map((i) =>
    i.toLowerCase()
  );
  const preferredCats = parseJsonArray(student.preferredCategories).map((c) =>
    c.toLowerCase()
  );
  const oppCategories =
    opportunity.categories?.map((c) => c.category.name.toLowerCase()) || [];

  const interestWeight = 25;
  totalWeight += interestWeight;
  if (oppCategories.length > 0) {
    const matchingCats = oppCategories.filter(
      (c) =>
        studentInterests.some((i) => i.includes(c) || c.includes(i)) ||
        preferredCats.some((p) => p.includes(c) || c.includes(p))
    );
    if (matchingCats.length > 0) {
      const catScore =
        (matchingCats.length / Math.max(oppCategories.length, 1)) *
        interestWeight;
      earnedScore += catScore;
      const catNames =
        opportunity.categories
          ?.filter((c) =>
            matchingCats.includes(c.category.name.toLowerCase())
          )
          .map((c) => c.category.name)
          .slice(0, 2) || [];
      reasons.push(
        `Matches your interest in ${catNames.join(" & ")}`
      );
    }
  } else {
    earnedScore += interestWeight * 0.3; // partial if no categories
  }

  // 2. Skills (weight: 20)
  const studentSkills = parseJsonArray(student.skills).map((s) =>
    s.toLowerCase()
  );
  const oppSkills = opportunity.requiredSkills || [];
  const skillWeight = 20;
  totalWeight += skillWeight;

  if (oppSkills.length > 0) {
    const required = oppSkills.filter((s) => s.isRequired);
    const preferred = oppSkills.filter((s) => !s.isRequired);

    let skillScore = 0;
    const matchedRequired = required.filter((s) =>
      studentSkills.some(
        (ss) =>
          ss.includes(s.skill.name.toLowerCase()) ||
          s.skill.name.toLowerCase().includes(ss)
      )
    );
    const matchedPreferred = preferred.filter((s) =>
      studentSkills.some(
        (ss) =>
          ss.includes(s.skill.name.toLowerCase()) ||
          s.skill.name.toLowerCase().includes(ss)
      )
    );

    if (required.length > 0) {
      const reqRatio = matchedRequired.length / required.length;
      skillScore += reqRatio * 0.7 * skillWeight;
      if (matchedRequired.length > 0) {
        reasons.push(
          `You have the required ${matchedRequired
            .map((s) => s.skill.name)
            .slice(0, 2)
            .join(", ")} skill${matchedRequired.length > 1 ? "s" : ""}`
        );
      }
    } else {
      skillScore += 0.4 * skillWeight; // no required skills = partial credit
    }

    if (preferred.length > 0 && matchedPreferred.length > 0) {
      skillScore +=
        (matchedPreferred.length / preferred.length) * 0.3 * skillWeight;
      if (matchedRequired.length === 0) {
        reasons.push(
          `You have preferred skills: ${matchedPreferred
            .map((s) => s.skill.name)
            .slice(0, 2)
            .join(", ")}`
        );
      }
    }

    earnedScore += Math.min(skillScore, skillWeight);
  } else {
    earnedScore += skillWeight * 0.5;
  }

  // 3. Age requirement (weight: 15)
  const ageWeight = 15;
  totalWeight += ageWeight;
  if (student.age != null) {
    const minOk = opportunity.minAge == null || student.age >= opportunity.minAge;
    const maxOk = opportunity.maxAge == null || student.age <= opportunity.maxAge;
    if (minOk && maxOk) {
      earnedScore += ageWeight;
      if (opportunity.minAge || opportunity.maxAge) {
        reasons.push("You meet the age requirement");
      }
    } else {
      // 0 score for age if not met
      reasons.push("Age requirement may not match");
    }
  } else {
    earnedScore += ageWeight * 0.4; // unknown age = partial
  }

  // 4. Distance / Travel range (weight: 20)
  const distanceWeight = 20;
  totalWeight += distanceWeight;
  let distanceMiles: number | null = null;

  if (opportunity.isRemote) {
    earnedScore += distanceWeight;
    reasons.push("Remote opportunity — no travel needed");
  } else {
    const studentCoords =
      student.latitude && student.longitude
        ? { lat: student.latitude, lng: student.longitude }
        : getCoordsFromZip(student.zipCode);
    const oppCoords =
      opportunity.latitude && opportunity.longitude
        ? { lat: opportunity.latitude, lng: opportunity.longitude }
        : getCoordsFromZip(opportunity.zipCode);

    if (studentCoords && oppCoords) {
      distanceMiles = haversineDistance(
        studentCoords.lat,
        studentCoords.lng,
        oppCoords.lat,
        oppCoords.lng
      );
      const maxTravel = student.travelDistance || 15;
      if (distanceMiles <= maxTravel) {
        // Closer = higher score
        const ratio = 1 - distanceMiles / (maxTravel * 1.5);
        earnedScore += Math.max(0.3, ratio) * distanceWeight;
        reasons.push(`${distanceMiles} miles away`);
      } else if (distanceMiles <= maxTravel * 1.5) {
        earnedScore += 0.3 * distanceWeight;
        reasons.push(`${distanceMiles} miles away (slightly outside preferred range)`);
      } else {
        // Still some points but low
        earnedScore += 0.1 * distanceWeight;
        reasons.push(`${distanceMiles} miles away (outside travel range)`);
      }
    } else {
      earnedScore += distanceWeight * 0.4;
    }
  }

  // 5. Available days (weight: 12)
  const dayWeight = 12;
  totalWeight += dayWeight;
  const studentDays = parseJsonArray(student.availableDays).map((d) =>
    d.toLowerCase()
  );
  const oppDays = parseJsonArray(opportunity.daysOfWeek).map((d) =>
    d.toLowerCase()
  );

  if (oppDays.length > 0 && studentDays.length > 0) {
    const matchingDays = oppDays.filter((d) => studentDays.includes(d));
    if (matchingDays.length > 0) {
      earnedScore +=
        (matchingDays.length / oppDays.length) * dayWeight;
      const dayLabel =
        matchingDays[0].charAt(0).toUpperCase() + matchingDays[0].slice(1);
      reasons.push(`Available on ${dayLabel}${matchingDays.length > 1 ? "s" : ""}`);
    }
  } else if (oppDays.length === 0) {
    earnedScore += dayWeight * 0.6;
  } else {
    earnedScore += dayWeight * 0.2;
  }

  // 6. Available times (weight: 8)
  const timeWeight = 8;
  totalWeight += timeWeight;
  const studentTimes = parseJsonObject(student.availableTimes);
  // Simplified: if any overlapping day has times, give credit
  if (Object.keys(studentTimes).length > 0 && oppDays.length > 0) {
    const hasOverlap = oppDays.some((d) => {
      const dayKey = d.charAt(0).toUpperCase() + d.slice(1);
      return studentTimes[dayKey]?.length > 0 || studentTimes[d]?.length > 0;
    });
    if (hasOverlap) {
      earnedScore += timeWeight;
      reasons.push("Fits your available times");
    } else {
      earnedScore += timeWeight * 0.3;
    }
  } else {
    earnedScore += timeWeight * 0.5;
  }

  // Normalize to 0-100
  const rawScore = totalWeight > 0 ? (earnedScore / totalWeight) * 100 : 50;
  const score = Math.round(Math.min(99, Math.max(15, rawScore)));

  // Ensure at least a couple of reasons
  if (reasons.length === 0) {
    reasons.push("General match based on your profile");
  }

  return { score, reasons: reasons.slice(0, 5) };
}

export function sortByMatch(
  items: { matchScore?: number | null; [key: string]: any }[]
) {
  return [...items].sort(
    (a, b) => (b.matchScore || 0) - (a.matchScore || 0)
  );
}
