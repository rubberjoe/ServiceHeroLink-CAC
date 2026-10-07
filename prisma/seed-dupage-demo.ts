/**
 * VolunteerMatch — DuPage County, Illinois DEMO / SEED DATA
 * ========================================================
 * SAFE / IDEMPOTENT seed script. Does NOT:
 *   - truncate tables
 *   - delete existing users, organizations, or opportunities
 *   - reset the database
 *
 * Identifies its own records via stable emails / slugs:
 *   - Students:  *.student.seed@volunteermatch-demo.local
 *   - Orgs:      seed+{slug}@volunteermatch-demo.local
 *   - Admin:     admin.seed@volunteermatch-demo.local
 *   - Orgs/opps descriptions include marker: [DEMO SEED]
 *
 * Demo student password (all students): CHANGE_ME_seed_student
 * Demo org password: {normalizedOrgName}123  (see normalizeOrgPassword)
 *
 * Run explicitly (never on every deploy):
 *   npx tsx prisma/seed-dupage-demo.ts
 *   npm run db:seed:demo
 *
 * Sources: official org websites and public volunteer pages (listed per org).
 */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEMO_MARKER = "[DEMO SEED]";
const STUDENT_PASSWORD = "CHANGE_ME_seed_student";
const STUDENT_DOMAIN = "volunteermatch-demo.local";

function slugify(name: string): string {
  return (
    name
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "organization"
  );
}

function normalizeOrgPassword(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/['']/g, "")
      .replace(/[^a-z0-9]/g, "") + "123"
  );
}

function seedOrgEmail(slug: string): string {
  return `seed+${slug}@${STUDENT_DOMAIN}`;
}

type OppSeed = {
  title: string;
  description: string;
  requirements?: string;
  city: string;
  state: string;
  zipCode?: string;
  address?: string;
  minAge?: number;
  maxAge?: number;
  daysOfWeek?: string[];
  startTime?: string;
  endTime?: string;
  spotsAvailable?: number;
  categories: string[];
  skills?: string[];
  sourceUrl: string;
  latitude?: number;
  longitude?: number;
};

type OrgSeed = {
  name: string;
  description: string;
  mission?: string;
  website?: string;
  phone?: string;
  email?: string;
  address?: string;
  city: string;
  state: string;
  zipCode: string;
  latitude?: number;
  longitude?: number;
  causes: string[];
  orgType?: string;
  opportunities: OppSeed[];
  sourceNote: string;
};

/** Real DuPage-area organizations with public volunteer programs (verified from public sites). */
const ORGS: OrgSeed[] = [
  {
    name: "Loaves & Fishes Community Services",
    description: `${DEMO_MARKER} Nonprofit fighting hunger and poverty in DuPage and surrounding counties through food distribution and support services. Public volunteer program powers pantry and market operations.`,
    mission: "To end hunger and poverty in our community.",
    website: "https://www.loaves-fishes.org/volunteer/",
    phone: "630-355-3663",
    address: "1871 High Grove Lane",
    city: "Naperville",
    state: "IL",
    zipCode: "60540",
    latitude: 41.7508,
    longitude: -88.1535,
    causes: ["Food Assistance", "Community Service", "Poverty Relief"],
    sourceNote: "https://www.loaves-fishes.org/volunteer/",
    opportunities: [
      {
        title: "Individual Food Pantry / Market Volunteer",
        description: `${DEMO_MARKER} Support food distribution shifts at Loaves & Fishes (350+ shifts/week). Tasks vary by shift—packing, market support, and operations. Individuals 16+; orientation required via Better Impact per public volunteer page.`,
        requirements: "Ages 16+. Create Better Impact account and attend orientation (public program requirement).",
        city: "Naperville",
        state: "IL",
        zipCode: "60540",
        address: "1871 High Grove Lane",
        minAge: 16,
        daysOfWeek: ["Tuesday", "Wednesday", "Thursday", "Saturday"],
        spotsAvailable: 20,
        categories: ["Food Assistance", "Community Service"],
        skills: ["Customer Service", "Organization"],
        sourceUrl: "https://www.loaves-fishes.org/volunteer/",
        latitude: 41.7508,
        longitude: -88.1535,
      },
      {
        title: "Teen Time Volunteer (Ages 14–15)",
        description: `${DEMO_MARKER} Teen-only volunteer shifts at the Naperville Market for high school students ages 14–15, designed to introduce teens to pantry volunteering.`,
        requirements: "Ages 14–15 and in high school (per public Teen Time program).",
        city: "Naperville",
        state: "IL",
        zipCode: "60540",
        minAge: 14,
        maxAge: 15,
        categories: ["Food Assistance", "Youth"],
        sourceUrl: "https://www.loaves-fishes.org/volunteer/",
      },
    ],
  },
  {
    name: "People's Resource Center",
    description: `${DEMO_MARKER} DuPage nonprofit providing food pantry, literacy, and support services. Wheaton and Westmont locations. Public food pantry volunteer roles include packing, stocking, and assisting shoppers.`,
    website: "https://www.peoplesrc.org/",
    phone: "630-682-5402",
    address: "201 S. Naperville Road",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    latitude: 41.8644,
    longitude: -88.1070,
    causes: ["Food Assistance", "Education", "Community Service"],
    sourceNote: "https://www.peoplesrc.org/food-pantry/ and Idealist listing",
    opportunities: [
      {
        title: "Wheaton Food Pantry Crew",
        description: `${DEMO_MARKER} Assist shoppers, pack groceries, unpack donations, and stock shelves at the Wheaton food pantry. Shifts weekdays, Wednesday & Thursday evenings, and Saturday mornings (per public volunteer listings).`,
        requirements: "Age 13+. Able to stand ~3 hours and lift ~25 lbs (3 gal of water) as stated publicly.",
        city: "Wheaton",
        state: "IL",
        zipCode: "60187",
        address: "201 S. Naperville Road",
        minAge: 13,
        daysOfWeek: ["Tuesday", "Wednesday", "Thursday", "Saturday"],
        spotsAvailable: 15,
        categories: ["Food Assistance", "Community Service"],
        skills: ["Teamwork", "Lifting"],
        sourceUrl: "https://www.peoplesrc.org/",
        latitude: 41.8644,
        longitude: -88.1070,
      },
    ],
  },
  {
    name: "Glen House Food Pantry",
    description: `${DEMO_MARKER} Glen Ellyn food pantry serving neighbors who live, work, or attend school in DuPage County. Collaboration of local churches and community. Public volunteer signup available.`,
    website: "https://www.glenhousefoodpantry.org",
    phone: "630-469-8668",
    address: "55 N. Park Blvd.",
    city: "Glen Ellyn",
    state: "IL",
    zipCode: "60137",
    latitude: 41.8775,
    longitude: -88.0670,
    causes: ["Food Assistance", "Community Service"],
    sourceNote: "https://www.glenhousefoodpantry.org",
    opportunities: [
      {
        title: "Pantry Operations Volunteer",
        description: `${DEMO_MARKER} Help with pantry operations supporting DuPage neighbors experiencing food insecurity. Contact the pantry or use their public volunteer signup to schedule.`,
        city: "Glen Ellyn",
        state: "IL",
        zipCode: "60137",
        address: "55 N. Park Blvd.",
        categories: ["Food Assistance"],
        sourceUrl: "https://www.glenhousefoodpantry.org",
        latitude: 41.8775,
        longitude: -88.0670,
      },
    ],
  },
  {
    name: "The Outreach House",
    description: `${DEMO_MARKER} Lombard nonprofit offering food pantry, clothing closet, and immediate assistance. Welcomes individual and group volunteers with public shift times.`,
    website: "https://www.theoutreachhouse.org/get-involved",
    email: "volunteering@theoutreachhouse.org",
    address: "805 S Main St",
    city: "Lombard",
    state: "IL",
    zipCode: "60148",
    latitude: 41.8720,
    longitude: -88.0160,
    causes: ["Food Assistance", "Clothing", "Community Service"],
    sourceNote: "https://www.theoutreachhouse.org/get-involved",
    opportunities: [
      {
        title: "Unload, Sort & Stock Food Deliveries",
        description: `${DEMO_MARKER} Help unload food deliveries, sort items, and stock shelves. Public listing: ability to lift at least 15 lbs; Thursdays 11:30am–2pm.`,
        requirements: "Children must be at least 13 (unless organized group); 16 and under accompanied by an adult per public policy.",
        city: "Lombard",
        state: "IL",
        zipCode: "60148",
        minAge: 13,
        daysOfWeek: ["Thursday"],
        startTime: "11:30",
        endTime: "14:00",
        categories: ["Food Assistance"],
        skills: ["Lifting", "Organization"],
        sourceUrl: "https://www.theoutreachhouse.org/get-involved",
      },
      {
        title: "General Support — Sorting & Stocking",
        description: `${DEMO_MARKER} Sorting clothes/food and stocking shelves. Public shifts Mon/Wed/Fri 8:30am–12:30pm; ability to lift at least 15 lbs.`,
        city: "Lombard",
        state: "IL",
        minAge: 13,
        daysOfWeek: ["Monday", "Wednesday", "Friday"],
        startTime: "08:30",
        endTime: "12:30",
        categories: ["Food Assistance", "Community Service"],
        sourceUrl: "https://www.theoutreachhouse.org/get-involved",
      },
    ],
  },
  {
    name: "West Suburban Community Pantry",
    description: `${DEMO_MARKER} Serves families facing food insecurity in DuPage and Will Counties from Woodridge. Volunteers stock shelves, sort donations, pack orders, and support distribution.`,
    website: "https://wscpantry.org/volunteer/",
    phone: "630-512-9921",
    email: "volunteer@wscpantry.org",
    address: "6809 Hobson Valley Drive, Suite 118",
    city: "Woodridge",
    state: "IL",
    zipCode: "60517",
    latitude: 41.7440,
    longitude: -88.0500,
    causes: ["Food Assistance", "Community Service"],
    sourceNote: "https://wscpantry.org/volunteer/",
    opportunities: [
      {
        title: "Pantry Market Volunteer",
        description: `${DEMO_MARKER} Stock shelves, sort donations, pack online orders, load cars, and distribute food orders. Orientation required for new volunteers (public process).`,
        requirements: "Ages 14+. Able to remain active ~2 hours; able to lift a gallon of milk in each hand for market positions (public requirements).",
        city: "Woodridge",
        state: "IL",
        zipCode: "60517",
        minAge: 14,
        daysOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        spotsAvailable: 12,
        categories: ["Food Assistance"],
        sourceUrl: "https://wscpantry.org/volunteer/",
      },
    ],
  },
  {
    name: "Neighborhood Food Pantries",
    description: `${DEMO_MARKER} Network of pantries across northwest DuPage (Carol Stream, Glendale Heights, West Chicago, and more). Public volunteer roles include pantry assistants, order packing, and food rescue drivers.`,
    website: "https://www.neighborhoodfp.org/volunteer-at-our-pantries",
    email: "Volunteer@Neighborhoodfp.org",
    address: "123 Fremont Street",
    city: "West Chicago",
    state: "IL",
    zipCode: "60185",
    latitude: 41.8840,
    longitude: -88.2040,
    causes: ["Food Assistance", "Community Service"],
    sourceNote: "https://www.neighborhoodfp.org/volunteer-at-our-pantries",
    opportunities: [
      {
        title: "Carol Stream Pantry Assistant",
        description: `${DEMO_MARKER} Pantry assistants needed Tuesdays and Thursdays 12:00–3:00 p.m. at Lutheran Church of the Master location (Carol Stream). Also needs for packing online orders.`,
        city: "Carol Stream",
        state: "IL",
        zipCode: "60188",
        daysOfWeek: ["Tuesday", "Thursday"],
        startTime: "12:00",
        endTime: "15:00",
        categories: ["Food Assistance"],
        sourceUrl: "https://www.neighborhoodfp.org/volunteer-at-our-pantries",
      },
      {
        title: "Volunteer Driver — Food Rescue / Delivery",
        description: `${DEMO_MARKER} Drivers needed at multiple pantry locations for food rescue and home delivery of online orders. Good driving record; ability to lift ~25 lbs for some routes (public listing).`,
        requirements: "Valid driver's license and good driving record per public volunteer driver needs.",
        city: "West Chicago",
        state: "IL",
        categories: ["Food Assistance", "Transportation"],
        skills: ["Driving"],
        sourceUrl: "https://www.neighborhoodfp.org/volunteer-at-our-pantries",
      },
    ],
  },
  {
    name: "Forest Preserve District of DuPage County",
    description: `${DEMO_MARKER} Public agency stewarding DuPage forest preserves. Extensive volunteer programs: natural resources, wildlife center, nature education, historic sites, and special events.`,
    website: "https://www.dupageforest.org/get-involved/volunteer",
    phone: "630-933-7233",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    latitude: 41.8660,
    longitude: -88.1070,
    causes: ["Environment", "Education", "Animals", "Community Service"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.dupageforest.org/get-involved/volunteer",
    opportunities: [
      {
        title: "Natural Resources Habitat Restoration",
        description: `${DEMO_MARKER} Restore prairies, wetlands, and woodlands by monitoring wildlife and improving habitats across the district. Flexible and scheduled programs available.`,
        city: "Wheaton",
        state: "IL",
        categories: ["Environment"],
        skills: ["Outdoor Work"],
        sourceUrl: "https://www.dupageforest.org/get-involved/volunteer",
      },
      {
        title: "DuPage Wildlife Conservation Center Support",
        description: `${DEMO_MARKER} Support care and rehabilitation of injured or orphaned wildlife at the DuPage Wildlife Conservation Center in Glen Ellyn (public volunteer program).`,
        city: "Glen Ellyn",
        state: "IL",
        categories: ["Animals", "Environment"],
        sourceUrl: "https://www.dupageforest.org/get-involved/volunteer",
      },
      {
        title: "Fullersburg Woods Nature Education Volunteer",
        description: `${DEMO_MARKER} Engage visitors in seasonal programs and hands-on nature activities at Fullersburg Woods Nature Education Center (Oak Brook).`,
        city: "Oak Brook",
        state: "IL",
        categories: ["Education", "Environment"],
        sourceUrl: "https://www.dupageforest.org/get-involved/volunteer",
      },
      {
        title: "Graue Mill and Museum Tour Volunteer",
        description: `${DEMO_MARKER} Lead tours and demonstrate 1850s artisan techniques for visitors at Graue Mill and Museum (Oak Brook).`,
        city: "Oak Brook",
        state: "IL",
        categories: ["Arts", "Education"],
        sourceUrl: "https://www.dupageforest.org/get-involved/volunteer",
      },
    ],
  },
  {
    name: "Wheaton Park District",
    description: `${DEMO_MARKER} Municipal park district offering recreation, athletics, Cosley Zoo, museum, and special events. Public volunteer paths include athletics coaching/refereeing (16+), zoo (18+), museum, and events.`,
    website: "https://wheatonparkdistrict.com/general/get-involved/",
    phone: "630-690-4880",
    address: "102 E. Wesley St.",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    latitude: 41.8661,
    longitude: -88.1070,
    causes: ["Sports", "Animals", "Community Service", "Arts"],
    orgType: "GOVERNMENT",
    sourceNote: "https://wheatonparkdistrict.com/general/get-involved/",
    opportunities: [
      {
        title: "Youth Athletics Coach or Referee",
        description: `${DEMO_MARKER} Coach or referee league sports including soccer, baseball, football, softball, and basketball. Applicants must be at least 16 years of age (public requirement).`,
        requirements: "Minimum age 16.",
        city: "Wheaton",
        state: "IL",
        minAge: 16,
        categories: ["Sports", "Youth"],
        skills: ["Sports", "Leadership"],
        sourceUrl: "https://wheatonparkdistrict.com/general/get-involved/",
      },
      {
        title: "Cosley Zoo Animal Care / Education Volunteer",
        description: `${DEMO_MARKER} Volunteer opportunities with Cosley Zoo animal care and education teams. Public listing: individuals 18 years of age and older.`,
        requirements: "Ages 18+.",
        city: "Wheaton",
        state: "IL",
        minAge: 18,
        categories: ["Animals", "Education"],
        sourceUrl: "https://wheatonparkdistrict.com/general/get-involved/",
      },
      {
        title: "Special Event Volunteer",
        description: `${DEMO_MARKER} Help at Wheaton Park District special events. Opportunities posted on individual event pages; contact park district for current needs.`,
        city: "Wheaton",
        state: "IL",
        categories: ["Community Service"],
        sourceUrl: "https://wheatonparkdistrict.com/general/get-involved/",
      },
    ],
  },
  {
    name: "Naperville Area Humane Society",
    description: `${DEMO_MARKER} Limited-admission animal shelter for dog and cat adoption, foster care, and education serving Naperville and western suburbs. In-shelter volunteers 18+; Junior Board for high schoolers 15+.`,
    website: "https://www.naperhumane.org/become-a-volunteer",
    phone: "630-420-8989",
    email: "volunteer@naperhumane.org",
    address: "1620 W Diehl Rd",
    city: "Naperville",
    state: "IL",
    zipCode: "60563",
    latitude: 41.8020,
    longitude: -88.1850,
    causes: ["Animals", "Community Service"],
    sourceNote: "https://www.naperhumane.org/become-a-volunteer",
    opportunities: [
      {
        title: "In-Shelter Animal Care Volunteer",
        description: `${DEMO_MARKER} Work directly with homeless animals—kennel upkeep, enrichment, laundry, and observations. Requires orientation, mentoring, and program fees as published by NAHS.`,
        requirements: "Ages 18+. Complete Fear Free Shelters program and orientation (public requirements).",
        city: "Naperville",
        state: "IL",
        zipCode: "60563",
        address: "1620 W Diehl Rd",
        minAge: 18,
        categories: ["Animals"],
        skills: ["Animal Care"],
        sourceUrl: "https://www.naperhumane.org/in-shelter-volunteering",
      },
      {
        title: "Junior Board / Youth Volunteer Path",
        description: `${DEMO_MARKER} Opportunities for high school students (Junior Board typically 15+) to support NAHS mission through youth-focused volunteer programming.`,
        requirements: "High school age; see NAHS Junior Board page for current age rules.",
        city: "Naperville",
        state: "IL",
        minAge: 15,
        categories: ["Animals", "Youth"],
        sourceUrl: "https://www.naperhumane.org/become-a-volunteer",
      },
    ],
  },
  {
    name: "DuPage County Animal Care & Control",
    description: `${DEMO_MARKER} County open-admission animal services (Wheaton facility). Public volunteer roles include dog walking/socializing, rabbit/small animal care, and related enrichment (via DuPage Animal Friends partnership info).`,
    website: "https://www.dupageanimalfriends.org/dcas.html",
    phone: "630-407-2800",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    latitude: 41.8660,
    longitude: -88.0900,
    causes: ["Animals", "Community Service"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.dupageanimalfriends.org/dcas.html",
    opportunities: [
      {
        title: "Dog Walking and Socializing",
        description: `${DEMO_MARKER} Keep adoptable dogs enriched with out-of-kennel time. Public volunteer openings noted Wednesday–Saturday.`,
        city: "Wheaton",
        state: "IL",
        daysOfWeek: ["Wednesday", "Thursday", "Friday", "Saturday"],
        categories: ["Animals"],
        sourceUrl: "https://www.dupageanimalfriends.org/dcas.html",
      },
      {
        title: "Rabbit / Small Animal Care",
        description: `${DEMO_MARKER} Cage cleaning and socializing for rabbits and small animals awaiting homes. Some shifts prefer prior handling experience (public listing).`,
        city: "Wheaton",
        state: "IL",
        categories: ["Animals"],
        sourceUrl: "https://www.dupageanimalfriends.org/dcas.html",
      },
    ],
  },
  {
    name: "Northern Illinois Food Bank",
    description: `${DEMO_MARKER} Regional food bank serving northern Illinois including DuPage partners. Geneva-area operations support partner pantries; public volunteer opportunities through solvehungertoday.org.`,
    website: "https://solvehungertoday.org/",
    phone: "630-443-6910",
    address: "273 Dearborn Ct.",
    city: "Geneva",
    state: "IL",
    zipCode: "60134",
    latitude: 41.8870,
    longitude: -88.3050,
    causes: ["Food Assistance", "Community Service"],
    sourceNote: "https://solvehungertoday.org/",
    opportunities: [
      {
        title: "Food Bank Warehouse / Packing Volunteer",
        description: `${DEMO_MARKER} Support regional food banking operations that supply DuPage pantries—sorting, packing, and distribution support. Check official volunteer portal for current shifts and age rules.`,
        city: "Geneva",
        state: "IL",
        zipCode: "60134",
        categories: ["Food Assistance"],
        sourceUrl: "https://solvehungertoday.org/",
      },
    ],
  },
  {
    name: "College of DuPage FUEL Pantry",
    description: `${DEMO_MARKER} On-campus food pantry supporting College of DuPage students experiencing food insecurity. Community food drives and volunteer support coordinated with campus and partners (e.g., local Rotary).`,
    website: "https://www.cod.edu/",
    city: "Glen Ellyn",
    state: "IL",
    zipCode: "60137",
    latitude: 41.8420,
    longitude: -88.0750,
    causes: ["Food Assistance", "Education", "Youth"],
    orgType: "SCHOOL",
    sourceNote: "Public reporting on COD FUEL Pantry and community drives",
    opportunities: [
      {
        title: "Campus Pantry Support Volunteer",
        description: `${DEMO_MARKER} Help keep the COD FUEL Pantry stocked and organized for students. Coordinate through campus channels; community food-drive support often organized with local groups.`,
        city: "Glen Ellyn",
        state: "IL",
        categories: ["Food Assistance", "Education"],
        sourceUrl: "https://www.cod.edu/",
      },
    ],
  },
  {
    name: "B.R. Ryall YMCA of Northwestern DuPage County",
    description: `${DEMO_MARKER} YMCA serving Glen Ellyn and northwestern DuPage with youth development, healthy living, and social responsibility programs. Community collection and volunteer engagement often partner with local causes.`,
    website: "https://www.ryallymca.org/",
    city: "Glen Ellyn",
    state: "IL",
    zipCode: "60137",
    latitude: 41.8770,
    longitude: -88.0670,
    causes: ["Youth", "Sports", "Community Service"],
    sourceNote: "https://www.ryallymca.org/",
    opportunities: [
      {
        title: "Youth Program & Community Event Volunteer",
        description: `${DEMO_MARKER} Support YMCA youth programs and community events. Contact the Y for current volunteer openings and age requirements.`,
        city: "Glen Ellyn",
        state: "IL",
        categories: ["Youth", "Community Service"],
        sourceUrl: "https://www.ryallymca.org/",
      },
    ],
  },
  {
    name: "Glen Ellyn Public Library",
    description: `${DEMO_MARKER} Public library serving Glen Ellyn with programs, literacy support, and community events. Volunteer needs vary by season; contact the library for current openings.`,
    website: "https://www.gepl.org/",
    city: "Glen Ellyn",
    state: "IL",
    zipCode: "60137",
    latitude: 41.8775,
    longitude: -88.0670,
    causes: ["Education", "Arts", "Community Service"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.gepl.org/",
    opportunities: [
      {
        title: "Library Program & Shelving Volunteer",
        description: `${DEMO_MARKER} Assist with shelving, program setup, and community literacy events as openings allow. Confirm current roles with Glen Ellyn Public Library staff.`,
        city: "Glen Ellyn",
        state: "IL",
        categories: ["Education"],
        sourceUrl: "https://www.gepl.org/",
      },
    ],
  },
  {
    name: "Naperville Public Library",
    description: `${DEMO_MARKER} Multi-branch public library system in Naperville offering education programs, events, and community resources. Volunteer opportunities posted periodically by the library.`,
    website: "https://www.naperville-lib.org/",
    city: "Naperville",
    state: "IL",
    zipCode: "60540",
    latitude: 41.7508,
    longitude: -88.1535,
    causes: ["Education", "Community Service"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.naperville-lib.org/",
    opportunities: [
      {
        title: "Library Support Volunteer",
        description: `${DEMO_MARKER} Support Naperville Public Library operations and programs when volunteer roles are posted. Check the library website for current applications and age guidelines.`,
        city: "Naperville",
        state: "IL",
        categories: ["Education"],
        sourceUrl: "https://www.naperville-lib.org/",
      },
    ],
  },
  {
    name: "Downers Grove Public Library",
    description: `${DEMO_MARKER} Public library in Downers Grove with community programs and resource directory supporting local residents. Volunteer availability varies; contact library for current needs.`,
    website: "https://dglibrary.org/",
    city: "Downers Grove",
    state: "IL",
    zipCode: "60515",
    latitude: 41.8089,
    longitude: -88.0112,
    causes: ["Education", "Community Service"],
    orgType: "GOVERNMENT",
    sourceNote: "https://dglibrary.org/",
    opportunities: [
      {
        title: "Library Community Program Volunteer",
        description: `${DEMO_MARKER} Help with library programs and community information services when openings exist.`,
        city: "Downers Grove",
        state: "IL",
        categories: ["Education"],
        sourceUrl: "https://dglibrary.org/",
      },
    ],
  },
  {
    name: "Elmhurst Public Library",
    description: `${DEMO_MARKER} Public library serving Elmhurst with literacy, youth, and community programming.`,
    website: "https://www.elmhurstpubliclibrary.org/",
    city: "Elmhurst",
    state: "IL",
    zipCode: "60126",
    latitude: 41.8995,
    longitude: -87.9403,
    causes: ["Education", "Youth"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.elmhurstpubliclibrary.org/",
    opportunities: [
      {
        title: "Youth & Literacy Program Volunteer",
        description: `${DEMO_MARKER} Support youth and literacy programs as volunteer roles are available through Elmhurst Public Library.`,
        city: "Elmhurst",
        state: "IL",
        categories: ["Education", "Youth"],
        sourceUrl: "https://www.elmhurstpubliclibrary.org/",
      },
    ],
  },
  {
    name: "Lisle Township Food Pantry",
    description: `${DEMO_MARKER} Township food pantry serving Lisle Township residents (Lisle, parts of Downers Grove, Bolingbrook, Woodridge, Naperville). Public hours listed by township resources.`,
    website: "https://www.lisletownship.com/",
    phone: "630-671-1570",
    address: "4711 Indiana Avenue",
    city: "Lisle",
    state: "IL",
    zipCode: "60532",
    latitude: 41.8010,
    longitude: -88.0740,
    causes: ["Food Assistance"],
    orgType: "GOVERNMENT",
    sourceNote: "Township / community resource directories",
    opportunities: [
      {
        title: "Township Pantry Helper",
        description: `${DEMO_MARKER} Assist with pantry distribution and organization during public service hours (commonly Mon/Wed/Fri midday per community directories—confirm with township).`,
        city: "Lisle",
        state: "IL",
        zipCode: "60532",
        daysOfWeek: ["Monday", "Wednesday", "Friday"],
        categories: ["Food Assistance"],
        sourceUrl: "https://www.lisletownship.com/",
      },
    ],
  },
  {
    name: "HCS Family Services",
    description: `${DEMO_MARKER} Serves southeast DuPage with food pantry and family support aiming to prevent homelessness and food insecurity.`,
    website: "https://www.hcsfamilyservices.org/",
    phone: "630-323-2500",
    city: "Hinsdale",
    state: "IL",
    zipCode: "60521",
    latitude: 41.8009,
    longitude: -87.9370,
    causes: ["Food Assistance", "Housing", "Community Service"],
    sourceNote: "Community resource listings / organization site",
    opportunities: [
      {
        title: "Food Pantry & Family Support Volunteer",
        description: `${DEMO_MARKER} Support food pantry and family services operations. Contact HCS for current volunteer openings and requirements.`,
        city: "Hinsdale",
        state: "IL",
        categories: ["Food Assistance", "Community Service"],
        sourceUrl: "https://www.hcsfamilyservices.org/",
      },
    ],
  },
  {
    name: "Giving DuPage",
    description: `${DEMO_MARKER} Volunteer matching and community engagement resource connecting DuPage residents with local nonprofit needs, including forest preserve and partner opportunities.`,
    website: "https://www.givingdupage.org/",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    causes: ["Community Service", "Environment"],
    sourceNote: "https://www.givingdupage.org/",
    opportunities: [
      {
        title: "Community Connector / Event Support",
        description: `${DEMO_MARKER} Help connect neighbors to volunteer opportunities and support community engagement events coordinated through Giving DuPage partners.`,
        city: "Wheaton",
        state: "IL",
        categories: ["Community Service"],
        sourceUrl: "https://www.givingdupage.org/",
      },
    ],
  },
  {
    name: "DuPage County Historical Museum",
    description: `${DEMO_MARKER} Local history museum (Wheaton Park District partner). Public call for volunteers; model railroad exhibit and general museum support.`,
    website: "https://wheatonparkdistrict.com/general/get-involved/",
    phone: "630-510-4941",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    causes: ["Arts", "Education"],
    sourceNote: "https://wheatonparkdistrict.com/general/get-involved/",
    opportunities: [
      {
        title: "Museum & Exhibit Volunteer",
        description: `${DEMO_MARKER} Support museum operations and exhibits. Call 630-510-4941 for volunteer opportunities (public contact).`,
        city: "Wheaton",
        state: "IL",
        categories: ["Arts", "Education"],
        sourceUrl: "https://wheatonparkdistrict.com/general/get-involved/",
      },
    ],
  },
  {
    name: "Kline Creek Farm",
    description: `${DEMO_MARKER} Living history farm in West Chicago (Forest Preserve District of DuPage). Volunteers in period clothing help demonstrate 1890s farm life.`,
    website: "https://www.dupageforest.org/get-involved/volunteer",
    city: "West Chicago",
    state: "IL",
    zipCode: "60185",
    latitude: 41.8840,
    longitude: -88.2040,
    causes: ["Education", "Environment", "Arts"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.dupageforest.org/get-involved/volunteer",
    opportunities: [
      {
        title: "1890s Farm Life Interpreter",
        description: `${DEMO_MARKER} Dress in period clothing and assist staff demonstrating life on an 1890s farm at Kline Creek Farm.`,
        city: "West Chicago",
        state: "IL",
        categories: ["Education", "Arts"],
        sourceUrl: "https://www.dupageforest.org/get-involved/volunteer",
      },
    ],
  },
  {
    name: "Mayslake Peabody Estate",
    description: `${DEMO_MARKER} Historic estate in Oak Brook (Forest Preserve District). Volunteers interpret mansion history and care for historic gardens.`,
    website: "https://www.dupageforest.org/get-involved/volunteer",
    city: "Oak Brook",
    state: "IL",
    zipCode: "60523",
    latitude: 41.8320,
    longitude: -87.9280,
    causes: ["Arts", "Environment", "Education"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.dupageforest.org/get-involved/volunteer",
    opportunities: [
      {
        title: "Historic Estate & Garden Volunteer",
        description: `${DEMO_MARKER} Help interpret mansion history or care for historic gardens at Mayslake Peabody Estate.`,
        city: "Oak Brook",
        state: "IL",
        categories: ["Arts", "Environment"],
        sourceUrl: "https://www.dupageforest.org/get-involved/volunteer",
      },
    ],
  },
  {
    name: "St. James Farm",
    description: `${DEMO_MARKER} Forest preserve site in Warrenville. Volunteers share cultural and natural history of the site with visitors.`,
    website: "https://www.dupageforest.org/get-involved/volunteer",
    city: "Warrenville",
    state: "IL",
    zipCode: "60555",
    latitude: 41.8170,
    longitude: -88.1730,
    causes: ["Education", "Environment"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.dupageforest.org/get-involved/volunteer",
    opportunities: [
      {
        title: "Site History & Visitor Engagement Volunteer",
        description: `${DEMO_MARKER} Share cultural and natural history of St. James Farm with visitors.`,
        city: "Warrenville",
        state: "IL",
        categories: ["Education", "Environment"],
        sourceUrl: "https://www.dupageforest.org/get-involved/volunteer",
      },
    ],
  },
  {
    name: "Danada Equestrian Center",
    description: `${DEMO_MARKER} Forest Preserve equestrian facility in Wheaton. Volunteers help care for horses with daily feeding and stable chores.`,
    website: "https://www.dupageforest.org/get-involved/volunteer",
    city: "Wheaton",
    state: "IL",
    zipCode: "60189",
    latitude: 41.8500,
    longitude: -88.1200,
    causes: ["Animals", "Environment"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.dupageforest.org/get-involved/volunteer",
    opportunities: [
      {
        title: "Horse Care & Stable Volunteer",
        description: `${DEMO_MARKER} Care for horses by helping with daily feeding and stable chores at Danada Equestrian Center.`,
        city: "Wheaton",
        state: "IL",
        categories: ["Animals"],
        skills: ["Animal Care"],
        sourceUrl: "https://www.dupageforest.org/get-involved/volunteer",
      },
    ],
  },
  {
    name: "Wayne Township Food Pantry",
    description: `${DEMO_MARKER} Township pantry in West Chicago serving local residents with scheduled distribution hours published in DuPage food pantry directories.`,
    phone: "630-231-7173",
    address: "27W031 North Ave.",
    city: "West Chicago",
    state: "IL",
    zipCode: "60185",
    latitude: 41.8840,
    longitude: -88.2040,
    causes: ["Food Assistance"],
    orgType: "GOVERNMENT",
    sourceNote: "DuPage County food pantry directory",
    opportunities: [
      {
        title: "Township Food Distribution Volunteer",
        description: `${DEMO_MARKER} Support distribution and donation processing during published pantry hours. Confirm schedule with Wayne Township.`,
        city: "West Chicago",
        state: "IL",
        categories: ["Food Assistance"],
        sourceUrl: "https://www.dupagecounty.gov/food",
      },
    ],
  },
  {
    name: "Anderson Humane",
    description: `${DEMO_MARKER} Regional humane organization with volunteer programs (ages 16+) including cat care, dog care, and community support. Serves broader Fox Valley/DuPage-adjacent communities; Bloomingdale Petco partnership noted publicly.`,
    website: "https://ahconnects.org/volunteer/",
    city: "Bloomingdale",
    state: "IL",
    zipCode: "60108",
    latitude: 41.9575,
    longitude: -88.0807,
    causes: ["Animals"],
    sourceNote: "https://ahconnects.org/volunteer/",
    opportunities: [
      {
        title: "Cat Care Volunteer",
        description: `${DEMO_MARKER} Feeding, cleaning, socializing, dishes, and laundry for shelter cats. Ages 16+; membership/training requirements published by Anderson Humane.`,
        requirements: "Ages 16+. Program membership and training per public volunteer page.",
        city: "Bloomingdale",
        state: "IL",
        minAge: 16,
        categories: ["Animals"],
        sourceUrl: "https://ahconnects.org/volunteer/",
      },
    ],
  },
  {
    name: "Hinsdale Humane Society",
    description: `${DEMO_MARKER} Animal shelter/humane society serving Hinsdale and nearby communities. Contact organization for current volunteer programs.`,
    website: "https://www.hinsdalehumanesociety.org/",
    phone: "630-323-5630",
    city: "Hinsdale",
    state: "IL",
    zipCode: "60521",
    latitude: 41.8009,
    longitude: -87.9370,
    causes: ["Animals"],
    sourceNote: "Organization public presence / directories",
    opportunities: [
      {
        title: "Shelter Support Volunteer",
        description: `${DEMO_MARKER} Support animal care and shelter operations as roles are available. Confirm requirements directly with Hinsdale Humane Society.`,
        city: "Hinsdale",
        state: "IL",
        categories: ["Animals"],
        sourceUrl: "https://www.hinsdalehumanesociety.org/",
      },
    ],
  },
  {
    name: "A.D.O.P.T. Pet Shelter",
    description: `${DEMO_MARKER} Pet shelter serving the Naperville area. Public contact for adoption and volunteer interest.`,
    phone: "630-355-2299",
    city: "Naperville",
    state: "IL",
    zipCode: "60540",
    latitude: 41.7508,
    longitude: -88.1535,
    causes: ["Animals"],
    sourceNote: "Public directories listing A.D.O.P.T. Pet Shelter",
    opportunities: [
      {
        title: "Pet Shelter Assistant",
        description: `${DEMO_MARKER} Assist with shelter operations and animal enrichment as volunteer openings allow. Contact the shelter for current needs and age rules.`,
        city: "Naperville",
        state: "IL",
        categories: ["Animals"],
        sourceUrl: "https://www.naperville.il.us/",
      },
    ],
  },
  {
    name: "Bridge Communities",
    description: `${DEMO_MARKER} DuPage-area nonprofit helping families through housing crises with mentoring and supportive services. Community volunteers often support mentoring and events.`,
    website: "https://www.bridgecommunities.org/",
    city: "Glen Ellyn",
    state: "IL",
    zipCode: "60137",
    latitude: 41.8775,
    longitude: -88.0670,
    causes: ["Housing", "Community Service", "Education"],
    sourceNote: "https://www.bridgecommunities.org/",
    opportunities: [
      {
        title: "Family Mentor / Program Support",
        description: `${DEMO_MARKER} Support Bridge Communities programs for families navigating housing challenges. Mentoring roles typically require adult volunteers—confirm with the organization.`,
        city: "Glen Ellyn",
        state: "IL",
        minAge: 18,
        categories: ["Housing", "Community Service"],
        sourceUrl: "https://www.bridgecommunities.org/",
      },
    ],
  },
  {
    name: "360 Youth Services",
    description: `${DEMO_MARKER} Youth services organization in the Naperville/DuPage area supporting young people with counseling, housing, and prevention programs.`,
    website: "https://www.360youthservices.org/",
    city: "Naperville",
    state: "IL",
    zipCode: "60540",
    latitude: 41.7508,
    longitude: -88.1535,
    causes: ["Youth", "Community Service", "Education"],
    sourceNote: "https://www.360youthservices.org/",
    opportunities: [
      {
        title: "Youth Program Support Volunteer",
        description: `${DEMO_MARKER} Support youth programs and events. Contact 360 Youth Services for current volunteer roles and screening requirements.`,
        city: "Naperville",
        state: "IL",
        categories: ["Youth"],
        sourceUrl: "https://www.360youthservices.org/",
      },
    ],
  },
  {
    name: "DupagePads",
    description: `${DEMO_MARKER} Continuum of care for people experiencing homelessness in DuPage County—shelter, housing, and supportive services. Volunteers support operations and guest services as roles allow.`,
    website: "https://dupagepads.org/",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    latitude: 41.8660,
    longitude: -88.1070,
    causes: ["Housing", "Community Service", "Food Assistance"],
    sourceNote: "https://dupagepads.org/",
    opportunities: [
      {
        title: "Shelter & Hospitality Volunteer",
        description: `${DEMO_MARKER} Support shelter hospitality and operations. Adult screening often required—confirm with DuPagePads before applying.`,
        city: "Wheaton",
        state: "IL",
        minAge: 18,
        categories: ["Housing", "Community Service"],
        sourceUrl: "https://dupagepads.org/",
      },
    ],
  },
  {
    name: "Senior Services Associates — DuPage Area Support",
    description: `${DEMO_MARKER} Senior-focused community services and volunteer engagement in the broader collar-county region including DuPage-adjacent communities. Confirm local programs when volunteering.`,
    city: "Elmhurst",
    state: "IL",
    zipCode: "60126",
    latitude: 41.8995,
    longitude: -87.9403,
    causes: ["Senior Assistance", "Community Service"],
    sourceNote: "Community senior service directories",
    opportunities: [
      {
        title: "Senior Companionship & Program Volunteer",
        description: `${DEMO_MARKER} Companionship and program support for older adults. Contact local senior service providers for current openings and background check requirements.`,
        city: "Elmhurst",
        state: "IL",
        minAge: 16,
        categories: ["Senior Assistance"],
        sourceUrl: "https://www.dupagecounty.gov/",
      },
    ],
  },
  {
    name: "Elmhurst Park District",
    description: `${DEMO_MARKER} Municipal park district offering recreation, parks, and community events in Elmhurst. Volunteer needs include events and program support.`,
    website: "https://www.epd.org/",
    city: "Elmhurst",
    state: "IL",
    zipCode: "60126",
    latitude: 41.8995,
    longitude: -87.9403,
    causes: ["Sports", "Community Service", "Environment"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.epd.org/",
    opportunities: [
      {
        title: "Parks & Recreation Event Volunteer",
        description: `${DEMO_MARKER} Help at park district events and programs. Check Elmhurst Park District for seasonal volunteer postings.`,
        city: "Elmhurst",
        state: "IL",
        categories: ["Community Service", "Sports"],
        sourceUrl: "https://www.epd.org/",
      },
    ],
  },
  {
    name: "Naperville Park District",
    description: `${DEMO_MARKER} Large municipal park district in Naperville with sports, parks, and community programming. Volunteer and seasonal engagement opportunities vary by season.`,
    website: "https://www.napervilleparks.org/",
    city: "Naperville",
    state: "IL",
    zipCode: "60540",
    latitude: 41.7508,
    longitude: -88.1535,
    causes: ["Sports", "Environment", "Community Service"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.napervilleparks.org/",
    opportunities: [
      {
        title: "Park & Program Volunteer",
        description: `${DEMO_MARKER} Support Naperville Park District programs, events, and park stewardship when volunteer roles are listed publicly.`,
        city: "Naperville",
        state: "IL",
        categories: ["Community Service", "Sports"],
        sourceUrl: "https://www.napervilleparks.org/",
      },
    ],
  },
  {
    name: "Lombard Park District",
    description: `${DEMO_MARKER} Park district serving Lombard with recreation facilities and community events.`,
    website: "https://www.lombardparks.com/",
    city: "Lombard",
    state: "IL",
    zipCode: "60148",
    latitude: 41.8800,
    longitude: -88.0078,
    causes: ["Sports", "Community Service"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.lombardparks.com/",
    opportunities: [
      {
        title: "Recreation Event Volunteer",
        description: `${DEMO_MARKER} Assist with park district recreation events and community programs as openings allow.`,
        city: "Lombard",
        state: "IL",
        categories: ["Community Service"],
        sourceUrl: "https://www.lombardparks.com/",
      },
    ],
  },
  {
    name: "Downers Grove Park District",
    description: `${DEMO_MARKER} Park district serving Downers Grove with parks, recreation, and community engagement.`,
    website: "https://www.dgparks.org/",
    city: "Downers Grove",
    state: "IL",
    zipCode: "60515",
    latitude: 41.8089,
    longitude: -88.0112,
    causes: ["Sports", "Environment", "Community Service"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.dgparks.org/",
    opportunities: [
      {
        title: "Community Parks Volunteer",
        description: `${DEMO_MARKER} Support parks programs and special events. Contact Downers Grove Park District for current volunteer opportunities.`,
        city: "Downers Grove",
        state: "IL",
        categories: ["Community Service", "Environment"],
        sourceUrl: "https://www.dgparks.org/",
      },
    ],
  },
  {
    name: "Glen Ellyn Park District",
    description: `${DEMO_MARKER} Park district serving Glen Ellyn. Community volunteers support programs, foundation initiatives, and special events.`,
    website: "https://www.gepark.org/",
    city: "Glen Ellyn",
    state: "IL",
    zipCode: "60137",
    latitude: 41.8775,
    longitude: -88.0670,
    causes: ["Sports", "Community Service", "Environment"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.gepark.org/",
    opportunities: [
      {
        title: "Parks Foundation & Event Volunteer",
        description: `${DEMO_MARKER} Support Glen Ellyn Park District events and Parks Foundation activities. Contact the district for current volunteer needs.`,
        city: "Glen Ellyn",
        state: "IL",
        categories: ["Community Service"],
        sourceUrl: "https://www.gepark.org/",
      },
    ],
  },
  {
    name: "Villa Park Public Library",
    description: `${DEMO_MARKER} Public library serving Villa Park with community programs and resources.`,
    website: "https://www.vppl.info/",
    city: "Villa Park",
    state: "IL",
    zipCode: "60181",
    latitude: 41.8898,
    longitude: -87.9789,
    causes: ["Education", "Community Service"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.vppl.info/",
    opportunities: [
      {
        title: "Library Program Volunteer",
        description: `${DEMO_MARKER} Assist with library programs and customer support when volunteer openings are available.`,
        city: "Villa Park",
        state: "IL",
        categories: ["Education"],
        sourceUrl: "https://www.vppl.info/",
      },
    ],
  },
  {
    name: "Addison Public Library",
    description: `${DEMO_MARKER} Public library serving Addison residents with educational and community programming.`,
    website: "https://addisonlibrary.org/",
    city: "Addison",
    state: "IL",
    zipCode: "60101",
    latitude: 41.9317,
    longitude: -88.0070,
    causes: ["Education"],
    orgType: "GOVERNMENT",
    sourceNote: "https://addisonlibrary.org/",
    opportunities: [
      {
        title: "Library Support Volunteer",
        description: `${DEMO_MARKER} Support Addison Public Library programs and operations as volunteer roles permit.`,
        city: "Addison",
        state: "IL",
        categories: ["Education"],
        sourceUrl: "https://addisonlibrary.org/",
      },
    ],
  },
  {
    name: "Winfield Public Library",
    description: `${DEMO_MARKER} Public library serving Winfield with literacy and community services.`,
    website: "https://www.winfieldoakhurstlibrary.org/",
    city: "Winfield",
    state: "IL",
    zipCode: "60190",
    latitude: 41.8614,
    longitude: -88.1509,
    causes: ["Education"],
    orgType: "GOVERNMENT",
    sourceNote: "Public library listings",
    opportunities: [
      {
        title: "Library Helper",
        description: `${DEMO_MARKER} Help with library tasks and programs when the library is recruiting volunteers.`,
        city: "Winfield",
        state: "IL",
        categories: ["Education"],
        sourceUrl: "https://www.winfieldoakhurstlibrary.org/",
      },
    ],
  },
  {
    name: "Darien Park District",
    description: `${DEMO_MARKER} Park district serving Darien with recreation and community events.`,
    website: "https://www.darienparks.com/",
    city: "Darien",
    state: "IL",
    zipCode: "60561",
    latitude: 41.7514,
    longitude: -87.9739,
    causes: ["Sports", "Community Service"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.darienparks.com/",
    opportunities: [
      {
        title: "Recreation Volunteer",
        description: `${DEMO_MARKER} Support Darien Park District recreation programs and events as openings allow.`,
        city: "Darien",
        state: "IL",
        categories: ["Community Service", "Sports"],
        sourceUrl: "https://www.darienparks.com/",
      },
    ],
  },
  {
    name: "Woodridge Park District",
    description: `${DEMO_MARKER} Park district serving Woodridge with parks, recreation, and community programming.`,
    website: "https://www.woodridgeparks.org/",
    city: "Woodridge",
    state: "IL",
    zipCode: "60517",
    latitude: 41.7469,
    longitude: -88.0503,
    causes: ["Sports", "Community Service"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.woodridgeparks.org/",
    opportunities: [
      {
        title: "Parks Program Volunteer",
        description: `${DEMO_MARKER} Assist with Woodridge Park District programs and community events.`,
        city: "Woodridge",
        state: "IL",
        categories: ["Community Service"],
        sourceUrl: "https://www.woodridgeparks.org/",
      },
    ],
  },
  {
    name: "Bloomingdale Park District",
    description: `${DEMO_MARKER} Park district serving Bloomingdale with recreation and community engagement.`,
    website: "https://www.bloomingdaleparks.org/",
    city: "Bloomingdale",
    state: "IL",
    zipCode: "60108",
    latitude: 41.9575,
    longitude: -88.0807,
    causes: ["Sports", "Community Service"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.bloomingdaleparks.org/",
    opportunities: [
      {
        title: "Community Recreation Volunteer",
        description: `${DEMO_MARKER} Support Bloomingdale Park District events and programs when volunteer roles are open.`,
        city: "Bloomingdale",
        state: "IL",
        categories: ["Community Service", "Sports"],
        sourceUrl: "https://www.bloomingdaleparks.org/",
      },
    ],
  },
  {
    name: "Carol Stream Park District",
    description: `${DEMO_MARKER} Park district serving Carol Stream with sports, parks, and family programming.`,
    website: "https://www.csparks.org/",
    city: "Carol Stream",
    state: "IL",
    zipCode: "60188",
    latitude: 41.9125,
    longitude: -88.1348,
    causes: ["Sports", "Community Service", "Youth"],
    orgType: "GOVERNMENT",
    sourceNote: "https://www.csparks.org/",
    opportunities: [
      {
        title: "Youth Sports & Event Volunteer",
        description: `${DEMO_MARKER} Help with youth sports and park district events. Confirm age requirements with Carol Stream Park District.`,
        city: "Carol Stream",
        state: "IL",
        categories: ["Sports", "Youth"],
        sourceUrl: "https://www.csparks.org/",
      },
    ],
  },
  {
    name: "WeGo Together Community Market",
    description: `${DEMO_MARKER} Community food market program associated with People's Resource Center / West Chicago area distribution listed in DuPage pantry directories.`,
    phone: "630-682-5402",
    address: "300 E Forest Ave.",
    city: "West Chicago",
    state: "IL",
    zipCode: "60185",
    latitude: 41.8840,
    longitude: -88.2040,
    causes: ["Food Assistance"],
    sourceNote: "DuPage County food pantry directory",
    opportunities: [
      {
        title: "Community Market Distribution Volunteer",
        description: `${DEMO_MARKER} Support community market food distribution during published service windows (e.g., Tuesday evenings per county directory—confirm before arriving).`,
        city: "West Chicago",
        state: "IL",
        daysOfWeek: ["Tuesday"],
        categories: ["Food Assistance"],
        sourceUrl: "https://www.dupagecounty.gov/food",
      },
    ],
  },
  {
    name: "The Morton Arboretum",
    description: `${DEMO_MARKER} Tree-focused outdoor museum and research center in Lisle with a public volunteer program supporting grounds, collections, and visitor education.`,
    website: "https://mortonarb.org/",
    city: "Lisle",
    state: "IL",
    zipCode: "60532",
    latitude: 41.8160,
    longitude: -88.0640,
    causes: ["Environment", "Education", "Community Service"],
    sourceNote: "https://mortonarb.org/",
    opportunities: [
      {
        title: "Grounds, Garden & Visitor Education Volunteer",
        description: `${DEMO_MARKER} Help with planting, garden care, and visitor education at The Morton Arboretum. Roles, age minimums, and training vary—confirm current openings with the Arboretum.`,
        city: "Lisle",
        state: "IL",
        zipCode: "60532",
        categories: ["Environment", "Education"],
        sourceUrl: "https://mortonarb.org/",
        latitude: 41.8160,
        longitude: -88.0640,
      },
    ],
  },
  {
    name: "Ray Graham Association",
    description: `${DEMO_MARKER} DuPage-area nonprofit serving children and adults with disabilities through education, employment, and community programs. Volunteers support programs and events.`,
    website: "https://www.raygraham.org/",
    city: "Downers Grove",
    state: "IL",
    zipCode: "60515",
    latitude: 41.8089,
    longitude: -88.0112,
    causes: ["Disability Services", "Community Service"],
    sourceNote: "https://www.raygraham.org/",
    opportunities: [
      {
        title: "Program & Event Support Volunteer",
        description: `${DEMO_MARKER} Support programs and community events for people with disabilities. Screening and training requirements apply—contact Ray Graham Association for current volunteer roles.`,
        city: "Downers Grove",
        state: "IL",
        zipCode: "60515",
        categories: ["Disability Services", "Community Service"],
        sourceUrl: "https://www.raygraham.org/",
        latitude: 41.8089,
        longitude: -88.0112,
      },
    ],
  },
  {
    name: "Family Shelter Service",
    description: `${DEMO_MARKER} Wheaton-based nonprofit supporting individuals and families affected by domestic violence through shelter, counseling, and advocacy. Volunteer roles are screened and trained—confirm with the organization.`,
    website: "https://www.familyshelterservice.org/",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    latitude: 41.8660,
    longitude: -88.1070,
    causes: ["Family Support", "Community Service"],
    sourceNote: "https://www.familyshelterservice.org/",
    opportunities: [
      {
        title: "Community Support & Donation Drive Volunteer",
        description: `${DEMO_MARKER} Help with donation drives and community support activities. Direct-service roles typically require adult volunteers and training—confirm current openings with Family Shelter Service.`,
        city: "Wheaton",
        state: "IL",
        zipCode: "60187",
        minAge: 18,
        categories: ["Family Support", "Community Service"],
        sourceUrl: "https://www.familyshelterservice.org/",
        latitude: 41.8660,
        longitude: -88.1070,
      },
    ],
  },
  {
    name: "Metropolitan Family Services DuPage",
    description: `${DEMO_MARKER} DuPage office of a Chicago-area family services nonprofit offering counseling, youth programs, and financial coaching. Volunteers support programs and events as roles allow.`,
    website: "https://www.metrofamily.org/",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    latitude: 41.8660,
    longitude: -88.1070,
    causes: ["Family Support", "Youth", "Community Service"],
    sourceNote: "https://www.metrofamily.org/",
    opportunities: [
      {
        title: "Family & Youth Program Volunteer",
        description: `${DEMO_MARKER} Support family and youth programs at the DuPage office. Contact Metropolitan Family Services for current volunteer opportunities and screening requirements.`,
        city: "Wheaton",
        state: "IL",
        zipCode: "60187",
        categories: ["Youth", "Family Support"],
        sourceUrl: "https://www.metrofamily.org/",
        latitude: 41.8660,
        longitude: -88.1070,
      },
    ],
  },
  {
    name: "Almost Home Kids",
    description: `${DEMO_MARKER} Naperville nonprofit caring for medically fragile children and supporting their families. Volunteers help with events and family programs; confirm training requirements with the organization.`,
    website: "https://www.almosthomekids.org/",
    city: "Naperville",
    state: "IL",
    zipCode: "60540",
    latitude: 41.7508,
    longitude: -88.1535,
    causes: ["Youth", "Healthcare", "Community Service"],
    sourceNote: "https://www.almosthomekids.org/",
    opportunities: [
      {
        title: "Family Events & Program Support Volunteer",
        description: `${DEMO_MARKER} Support events and activities for children and families. Contact Almost Home Kids for current volunteer roles, age minimums, and screening.`,
        city: "Naperville",
        state: "IL",
        zipCode: "60540",
        categories: ["Youth", "Healthcare"],
        sourceUrl: "https://www.almosthomekids.org/",
        latitude: 41.7508,
        longitude: -88.1535,
      },
    ],
  },
  {
    name: "Naperville Responds for Veterans",
    description: `${DEMO_MARKER} Naperville-area nonprofit connecting veterans and their families with resources, events, and community support. Volunteers help with outreach and events.`,
    website: "https://www.napervilleresponds.org/",
    city: "Naperville",
    state: "IL",
    zipCode: "60540",
    latitude: 41.7508,
    longitude: -88.1535,
    causes: ["Veterans", "Community Service"],
    sourceNote: "https://www.napervilleresponds.org/",
    opportunities: [
      {
        title: "Veteran Outreach & Events Volunteer",
        description: `${DEMO_MARKER} Help with veteran outreach and community events. Confirm current volunteer needs with Naperville Responds for Veterans.`,
        city: "Naperville",
        state: "IL",
        zipCode: "60540",
        categories: ["Veterans", "Community Service"],
        sourceUrl: "https://www.napervilleresponds.org/",
        latitude: 41.7508,
        longitude: -88.1535,
      },
    ],
  },
  {
    name: "Cantigny Park",
    description: `${DEMO_MARKER} Public park, gardens, and museums in Wheaton with a volunteer program supporting grounds, gardens, and visitor programs.`,
    website: "https://www.cantigny.org/",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    latitude: 41.866,
    longitude: -88.107,
    causes: ["Environment", "Education", "Community Service"],
    sourceNote: "https://www.cantigny.org/",
    opportunities: [
      {
        title: "Gardens, Grounds & Visitor Services Volunteer",
        description: `${DEMO_MARKER} Help with garden care, grounds projects, and visitor services at Cantigny Park. Roles and age minimums vary—confirm current openings with Cantigny.`,
        city: "Wheaton",
        state: "IL",
        zipCode: "60187",
        categories: ["Environment", "Education"],
        sourceUrl: "https://www.cantigny.org/",
        latitude: 41.866,
        longitude: -88.107,
      },
    ],
  },
  {
    name: "Naper Settlement",
    description: `${DEMO_MARKER} Outdoor history museum in Naperville with volunteers who support tours, events, and historic programs.`,
    website: "https://www.napersettlement.org/",
    city: "Naperville",
    state: "IL",
    zipCode: "60540",
    latitude: 41.7508,
    longitude: -88.1535,
    causes: ["History", "Education", "Community Service"],
    sourceNote: "https://www.napersettlement.org/",
    opportunities: [
      {
        title: "Museum Guide & Event Volunteer",
        description: `${DEMO_MARKER} Support tours, special events, and historic programs at Naper Settlement. Confirm current volunteer roles and training with the museum.`,
        city: "Naperville",
        state: "IL",
        zipCode: "60540",
        categories: ["History", "Education"],
        sourceUrl: "https://www.napersettlement.org/",
        latitude: 41.7508,
        longitude: -88.1535,
      },
    ],
  },
  {
    name: "DuPage Children's Museum",
    description: `${DEMO_MARKER} Hands-on children's museum in Naperville where volunteers help families and support exhibits and programs.`,
    website: "https://www.dupagechildrens.org/",
    city: "Naperville",
    state: "IL",
    zipCode: "60540",
    latitude: 41.7508,
    longitude: -88.1535,
    causes: ["Youth", "Education", "Community Service"],
    sourceNote: "https://www.dupagechildrens.org/",
    opportunities: [
      {
        title: "Exhibit & Family Programs Volunteer",
        description: `${DEMO_MARKER} Help families engage with exhibits and support museum programs. Contact the museum for current volunteer roles and requirements.`,
        city: "Naperville",
        state: "IL",
        zipCode: "60540",
        categories: ["Youth", "Education"],
        sourceUrl: "https://www.dupagechildrens.org/",
        latitude: 41.7508,
        longitude: -88.1535,
      },
    ],
  },
  {
    name: "Little Friends",
    description: `${DEMO_MARKER} Naperville nonprofit serving children and adults with autism and other developmental disabilities. Volunteers support programs and events.`,
    website: "https://www.littlefriendsinc.org/",
    city: "Naperville",
    state: "IL",
    zipCode: "60540",
    latitude: 41.7508,
    longitude: -88.1535,
    causes: ["Disability Services", "Education", "Community Service"],
    sourceNote: "https://www.littlefriendsinc.org/",
    opportunities: [
      {
        title: "Program & Event Support Volunteer",
        description: `${DEMO_MARKER} Support programs and events for people with developmental disabilities. Screening and training requirements apply—confirm with Little Friends.`,
        city: "Naperville",
        state: "IL",
        zipCode: "60540",
        categories: ["Disability Services", "Community Service"],
        sourceUrl: "https://www.littlefriendsinc.org/",
        latitude: 41.7508,
        longitude: -88.1535,
      },
    ],
  },
  {
    name: "Illinois Prairie Path",
    description: `${DEMO_MARKER} Nonprofit that cares for the Illinois Prairie Path, a multi-use trail through DuPage County. Volunteers help with trail upkeep and events.`,
    website: "https://www.ipp.org/",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    latitude: 41.866,
    longitude: -88.107,
    causes: ["Environment", "Community Service"],
    sourceNote: "https://www.ipp.org/",
    opportunities: [
      {
        title: "Trail Maintenance Volunteer",
        description: `${DEMO_MARKER} Help with trail clean-up, planting, and upkeep along the Illinois Prairie Path. Confirm upcoming work days with the organization.`,
        city: "Wheaton",
        state: "IL",
        zipCode: "60187",
        categories: ["Environment", "Community Service"],
        sourceUrl: "https://www.ipp.org/",
        latitude: 41.866,
        longitude: -88.107,
      },
    ],
  },
  {
    name: "Glen Ellyn Children's Resource Center",
    description: `${DEMO_MARKER} Glen Ellyn nonprofit supporting young children and families through early childhood programs and resources.`,
    website: "https://www.gecrc.org/",
    city: "Glen Ellyn",
    state: "IL",
    zipCode: "60137",
    latitude: 41.8775,
    longitude: -88.067,
    causes: ["Youth", "Education", "Family Support"],
    sourceNote: "https://www.gecrc.org/",
    opportunities: [
      {
        title: "Early Childhood Program Volunteer",
        description: `${DEMO_MARKER} Support early childhood programs and family events. Confirm current volunteer needs and screening with the center.`,
        city: "Glen Ellyn",
        state: "IL",
        zipCode: "60137",
        categories: ["Youth", "Family Support"],
        sourceUrl: "https://www.gecrc.org/",
        latitude: 41.8775,
        longitude: -88.067,
      },
    ],
  },
  {
    name: "Elmhurst History Museum",
    description: `${DEMO_MARKER} Local history museum in Elmhurst where volunteers support exhibits, tours, and community events.`,
    website: "https://www.elmhurstmuseum.org/",
    city: "Elmhurst",
    state: "IL",
    zipCode: "60126",
    latitude: 41.8995,
    longitude: -87.9403,
    causes: ["History", "Education", "Community Service"],
    sourceNote: "https://www.elmhurstmuseum.org/",
    opportunities: [
      {
        title: "Museum & Events Volunteer",
        description: `${DEMO_MARKER} Help with exhibits, tours, and community events at the Elmhurst History Museum. Confirm current volunteer roles with the museum.`,
        city: "Elmhurst",
        state: "IL",
        zipCode: "60126",
        categories: ["History", "Education"],
        sourceUrl: "https://www.elmhurstmuseum.org/",
        latitude: 41.8995,
        longitude: -87.9403,
      },
    ],
  },
  {
    name: "Northwestern Medicine Central DuPage Hospital Volunteers",
    description: `${DEMO_MARKER} Hospital volunteer program in Winfield supporting patients, families, and staff. Roles, health screening, and age minimums vary—confirm with the hospital.`,
    website: "https://www.nm.org/",
    city: "Winfield",
    state: "IL",
    zipCode: "60190",
    latitude: 41.8678,
    longitude: -88.1612,
    causes: ["Healthcare", "Community Service"],
    sourceNote: "https://www.nm.org/",
    opportunities: [
      {
        title: "Hospital Volunteer",
        description: `${DEMO_MARKER} Support patients, families, and staff in non-clinical roles. Hospital volunteers typically complete screening and orientation—confirm current openings with the hospital.`,
        city: "Winfield",
        state: "IL",
        zipCode: "60190",
        categories: ["Healthcare", "Community Service"],
        sourceUrl: "https://www.nm.org/",
        latitude: 41.8678,
        longitude: -88.1612,
      },
    ],
  },
  {
    name: "Edward Hospital Volunteer Services",
    description: `${DEMO_MARKER} Hospital volunteer program in Naperville supporting patients, families, and staff. Roles, health screening, and age minimums vary—confirm with the hospital.`,
    website: "https://www.nm.org/",
    city: "Naperville",
    state: "IL",
    zipCode: "60540",
    latitude: 41.7508,
    longitude: -88.1535,
    causes: ["Healthcare", "Community Service"],
    sourceNote: "https://www.nm.org/",
    opportunities: [
      {
        title: "Hospital Volunteer",
        description: `${DEMO_MARKER} Support patients, families, and staff in non-clinical roles. Hospital volunteers typically complete screening and orientation—confirm current openings with the hospital.`,
        city: "Naperville",
        state: "IL",
        zipCode: "60540",
        categories: ["Healthcare", "Community Service"],
        sourceUrl: "https://www.nm.org/",
        latitude: 41.7508,
        longitude: -88.1535,
      },
    ],
  },
  {
    name: "DuPage County Health Department",
    description: `${DEMO_MARKER} County public health agency in Wheaton. Community volunteers may support public health events and emergency preparedness efforts.`,
    website: "https://www.dupagehealth.org/",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    latitude: 41.866,
    longitude: -88.107,
    causes: ["Healthcare", "Community Service"],
    sourceNote: "https://www.dupagehealth.org/",
    opportunities: [
      {
        title: "Public Health Event Volunteer",
        description: `${DEMO_MARKER} Support public health events and preparedness efforts in DuPage County. Training and eligibility vary—confirm current volunteer programs with the Health Department.`,
        city: "Wheaton",
        state: "IL",
        zipCode: "60187",
        categories: ["Healthcare", "Community Service"],
        sourceUrl: "https://www.dupagehealth.org/",
        latitude: 41.866,
        longitude: -88.107,
      },
    ],
  },
  {
    name: "Marie Wilkinson Food Pantry",
    description: `${DEMO_MARKER} Food pantry serving neighbors in need in the Elmhurst area. Volunteers help sort donations, stock shelves, and assist clients.`,
    website: "https://www.mariewilkinsonfoodpantry.org/",
    city: "Elmhurst",
    state: "IL",
    zipCode: "60126",
    latitude: 41.8995,
    longitude: -87.9403,
    causes: ["Food Security", "Community Service"],
    sourceNote: "https://www.mariewilkinsonfoodpantry.org/",
    opportunities: [
      {
        title: "Pantry Sorting & Distribution Volunteer",
        description: `${DEMO_MARKER} Sort and stock donations and help with distribution. Confirm current shifts and requirements with the pantry.`,
        city: "Elmhurst",
        state: "IL",
        zipCode: "60126",
        categories: ["Food Security", "Community Service"],
        sourceUrl: "https://www.mariewilkinsonfoodpantry.org/",
        latitude: 41.8995,
        longitude: -87.9403,
      },
    ],
  },
  {
    name: "Wheaton Public Library",
    description: `${DEMO_MARKER} Public library in Wheaton. Volunteers may support programs, events, and materials handling as roles allow.`,
    website: "https://www.wheatonlibrary.org/",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    latitude: 41.866,
    longitude: -88.107,
    causes: ["Education", "Community Service"],
    sourceNote: "https://www.wheatonlibrary.org/",
    opportunities: [
      {
        title: "Library Programs & Events Volunteer",
        description: `${DEMO_MARKER} Help with library programs, events, and materials. Confirm current volunteer roles and age requirements with the library.`,
        city: "Wheaton",
        state: "IL",
        zipCode: "60187",
        categories: ["Education", "Community Service"],
        sourceUrl: "https://www.wheatonlibrary.org/",
        latitude: 41.866,
        longitude: -88.107,
      },
    ],
  },
  {
    name: "Hinsdale Public Library",
    description: `${DEMO_MARKER} Public library in Hinsdale. Volunteers may support programs, events, and community outreach as roles allow.`,
    website: "https://hinsdalelibrary.info/",
    city: "Hinsdale",
    state: "IL",
    zipCode: "60521",
    latitude: 41.8009,
    longitude: -87.937,
    causes: ["Education", "Community Service"],
    sourceNote: "https://hinsdalelibrary.info/",
    opportunities: [
      {
        title: "Library Programs & Events Volunteer",
        description: `${DEMO_MARKER} Help with library programs and events. Confirm current volunteer roles and age requirements with the library.`,
        city: "Hinsdale",
        state: "IL",
        zipCode: "60521",
        categories: ["Education", "Community Service"],
        sourceUrl: "https://hinsdalelibrary.info/",
        latitude: 41.8009,
        longitude: -87.937,
      },
    ],
  },
  {
    name: "Westmont Public Library",
    description: `${DEMO_MARKER} Public library in Westmont. Volunteers may support programs, events, and community outreach as roles allow.`,
    website: "https://www.westmontlibrary.org/",
    city: "Westmont",
    state: "IL",
    zipCode: "60559",
    latitude: 41.7959,
    longitude: -87.9751,
    causes: ["Education", "Community Service"],
    sourceNote: "https://www.westmontlibrary.org/",
    opportunities: [
      {
        title: "Library Programs & Events Volunteer",
        description: `${DEMO_MARKER} Help with library programs and events. Confirm current volunteer roles and age requirements with the library.`,
        city: "Westmont",
        state: "IL",
        zipCode: "60559",
        categories: ["Education", "Community Service"],
        sourceUrl: "https://www.westmontlibrary.org/",
        latitude: 41.7959,
        longitude: -87.9751,
      },
    ],
  },
  {
    name: "Wheaton History Center",
    description: `${DEMO_MARKER} Local history organization in Wheaton that preserves and shares the area's history. Volunteers support exhibits, tours, and events.`,
    website: "https://www.wheatonhistory.org/",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    latitude: 41.866,
    longitude: -88.107,
    causes: ["History", "Education", "Community Service"],
    sourceNote: "https://www.wheatonhistory.org/",
    opportunities: [
      {
        title: "Museum & Events Volunteer",
        description: `${DEMO_MARKER} Help with exhibits, tours, and community events. Confirm current volunteer roles and training with the History Center.`,
        city: "Wheaton",
        state: "IL",
        zipCode: "60187",
        categories: ["History", "Education"],
        sourceUrl: "https://www.wheatonhistory.org/",
        latitude: 41.866,
        longitude: -88.107,
      },
    ],
  },
  {
    name: "Downers Grove Historical Society",
    description: `${DEMO_MARKER} Historical society and museum in Downers Grove. Volunteers support exhibits, tours, and community programs.`,
    website: "https://www.dghistory.org/",
    city: "Downers Grove",
    state: "IL",
    zipCode: "60515",
    latitude: 41.8089,
    longitude: -88.0112,
    causes: ["History", "Education", "Community Service"],
    sourceNote: "https://www.dghistory.org/",
    opportunities: [
      {
        title: "Museum Docent & Events Volunteer",
        description: `${DEMO_MARKER} Support museum tours, exhibits, and community programs. Confirm current volunteer roles with the historical society.`,
        city: "Downers Grove",
        state: "IL",
        zipCode: "60515",
        categories: ["History", "Education"],
        sourceUrl: "https://www.dghistory.org/",
        latitude: 41.8089,
        longitude: -88.0112,
      },
    ],
  },
  {
    name: "Lombard Historical Society",
    description: `${DEMO_MARKER} Historical society in Lombard that preserves local history and runs a museum and community programs. Volunteers help with tours and events.`,
    website: "https://www.lombardhistory.org/",
    city: "Lombard",
    state: "IL",
    zipCode: "60148",
    latitude: 41.88,
    longitude: -88.0078,
    causes: ["History", "Education", "Community Service"],
    sourceNote: "https://www.lombardhistory.org/",
    opportunities: [
      {
        title: "Museum Guide & Events Volunteer",
        description: `${DEMO_MARKER} Help with tours, exhibits, and community events. Confirm current volunteer roles with the historical society.`,
        city: "Lombard",
        state: "IL",
        zipCode: "60148",
        categories: ["History", "Education"],
        sourceUrl: "https://www.lombardhistory.org/",
        latitude: 41.88,
        longitude: -88.0078,
      },
    ],
  },
  {
    name: "Graue Mill and Museum",
    description: `${DEMO_MARKER} Historic working gristmill and museum in Oak Brook. Volunteers support tours, demonstrations, and special events.`,
    website: "https://www.grauemill.org/",
    city: "Oak Brook",
    state: "IL",
    zipCode: "60523",
    latitude: 41.8398,
    longitude: -87.9534,
    causes: ["History", "Education", "Community Service"],
    sourceNote: "https://www.grauemill.org/",
    opportunities: [
      {
        title: "Mill Guide & Event Volunteer",
        description: `${DEMO_MARKER} Help with tours, demonstrations, and special events at the mill. Confirm current volunteer roles and training with the museum.`,
        city: "Oak Brook",
        state: "IL",
        zipCode: "60523",
        categories: ["History", "Education"],
        sourceUrl: "https://www.grauemill.org/",
        latitude: 41.8398,
        longitude: -87.9534,
      },
    ],
  },
  {
    name: "Cosley Zoo",
    description: `${DEMO_MARKER} Small community zoo in Wheaton operated with the Wheaton Park District. Volunteers support animal and visitor education and events.`,
    website: "https://www.cosleyzoo.org/",
    city: "Wheaton",
    state: "IL",
    zipCode: "60187",
    latitude: 41.866,
    longitude: -88.107,
    causes: ["Animals", "Education", "Community Service"],
    sourceNote: "https://www.cosleyzoo.org/",
    opportunities: [
      {
        title: "Zoo Education & Events Volunteer",
        description: `${DEMO_MARKER} Support visitor education and special events at the zoo. Confirm current volunteer roles, age minimums, and training with Cosley Zoo.`,
        city: "Wheaton",
        state: "IL",
        zipCode: "60187",
        categories: ["Animals", "Education"],
        sourceUrl: "https://www.cosleyzoo.org/",
        latitude: 41.866,
        longitude: -88.107,
      },
    ],
  },
  {
    name: "Elmhurst Art Museum",
    description: `${DEMO_MARKER} Art museum in Elmhurst. Volunteers support gallery visitors, education programs, and events.`,
    website: "https://www.elmhurstartmuseum.org/",
    city: "Elmhurst",
    state: "IL",
    zipCode: "60126",
    latitude: 41.8995,
    longitude: -87.9403,
    causes: ["Arts & Culture", "Education", "Community Service"],
    sourceNote: "https://www.elmhurstartmuseum.org/",
    opportunities: [
      {
        title: "Gallery & Events Volunteer",
        description: `${DEMO_MARKER} Help with gallery visitors, education programs, and events. Confirm current volunteer roles with the museum.`,
        city: "Elmhurst",
        state: "IL",
        zipCode: "60126",
        categories: ["Arts & Culture", "Education"],
        sourceUrl: "https://www.elmhurstartmuseum.org/",
        latitude: 41.8995,
        longitude: -87.9403,
      },
    ],
  },
  {
    name: "AdventHealth Hinsdale Hospital Volunteers",
    description: `${DEMO_MARKER} Hospital volunteer program in Hinsdale supporting patients, families, and staff. Roles, health screening, and age minimums vary—confirm with the hospital.`,
    website: "https://www.adventhealth.com/",
    city: "Hinsdale",
    state: "IL",
    zipCode: "60521",
    latitude: 41.8009,
    longitude: -87.937,
    causes: ["Healthcare", "Community Service"],
    sourceNote: "https://www.adventhealth.com/",
    opportunities: [
      {
        title: "Hospital Volunteer",
        description: `${DEMO_MARKER} Support patients, families, and staff in non-clinical roles. Hospital volunteers typically complete screening and orientation—confirm current openings with the hospital.`,
        city: "Hinsdale",
        state: "IL",
        zipCode: "60521",
        categories: ["Healthcare", "Community Service"],
        sourceUrl: "https://www.adventhealth.com/",
        latitude: 41.8009,
        longitude: -87.937,
      },
    ],
  },
  {
    name: "Western DuPage Special Recreation Association",
    description: `${DEMO_MARKER} Provides recreation programs for people with disabilities in western DuPage communities. Volunteers support programs and events.`,
    website: "https://www.wdsra.org/",
    city: "Carol Stream",
    state: "IL",
    zipCode: "60188",
    latitude: 41.9125,
    longitude: -88.1348,
    causes: ["Disability Services", "Recreation", "Community Service"],
    sourceNote: "https://www.wdsra.org/",
    opportunities: [
      {
        title: "Recreation Program Volunteer",
        description: `${DEMO_MARKER} Assist with recreation programs and events for participants with disabilities. Training may be required—confirm current volunteer roles with the association.`,
        city: "Carol Stream",
        state: "IL",
        zipCode: "60188",
        categories: ["Disability Services", "Recreation"],
        sourceUrl: "https://www.wdsra.org/",
        latitude: 41.9125,
        longitude: -88.1348,
      },
    ],
  },
];

const FIRST_NAMES = [
  "Alex", "Tim", "Jeff", "Mike", "Sam", "Chris", "Jake", "Ben", "Ryan", "Ethan",
  "Noah", "Liam", "Daniel", "Matt", "Andrew", "Josh", "Tyler", "Nathan", "Adam", "Dylan",
  "Luke", "Owen", "Jack", "Max", "Evan", "Aiden", "Connor", "Brandon", "Logan", "Mason",
  "Jordan", "Casey", "Riley", "Taylor", "Morgan", "Avery", "Quinn", "Reese", "Skyler", "Cameron",
  "Harper", "Parker", "Drew", "Jamie", "Kelly", "Pat", "Robin", "Sidney", "Tracy", "Devon",
  "Charlie", "Frankie", "Joey", "Tommy", "Bobby", "Ricky", "Johnny", "Billy", "Eddie", "Andy",
];

const LAST_NAMES = [
  "Harper", "Brooks", "Coleman", "Foster", "Griffin", "Hayes", "Jenkins", "Keller", "Lawson", "Meyer",
  "Nolan", "Owens", "Porter", "Reed", "Sutton", "Tucker", "Vaughn", "Walsh", "York", "Zimmerman",
  "Bennett", "Carter", "Diaz", "Ellis", "Ford", "Gibson", "Hunt", "Ingram", "Jones", "King",
  "Lane", "Moore", "Nelson", "Ortiz", "Price", "Quinn", "Ross", "Sanders", "Turner", "Underwood",
];

const ZIP_CITIES: { city: string; zip: string; lat: number; lng: number }[] = [
  { city: "Glen Ellyn", zip: "60137", lat: 41.8775, lng: -88.0670 },
  { city: "Wheaton", zip: "60187", lat: 41.8660, lng: -88.1070 },
  { city: "Naperville", zip: "60540", lat: 41.7508, lng: -88.1535 },
  { city: "Lombard", zip: "60148", lat: 41.8800, lng: -88.0078 },
  { city: "Downers Grove", zip: "60515", lat: 41.8089, lng: -88.0112 },
  { city: "Elmhurst", zip: "60126", lat: 41.8995, lng: -87.9403 },
  { city: "Lisle", zip: "60532", lat: 41.8010, lng: -88.0740 },
  { city: "Carol Stream", zip: "60188", lat: 41.9125, lng: -88.1348 },
  { city: "Woodridge", zip: "60517", lat: 41.7469, lng: -88.0503 },
  { city: "Hinsdale", zip: "60521", lat: 41.8009, lng: -87.9370 },
];

async function ensureCategory(name: string): Promise<string> {
  const existing = await prisma.category.findUnique({ where: { name } });
  if (existing) return existing.id;
  const created = await prisma.category.create({
    data: { name, description: `${DEMO_MARKER} category` },
  });
  return created.id;
}

async function ensureSkill(name: string): Promise<string> {
  const existing = await prisma.skill.findUnique({ where: { name } });
  if (existing) return existing.id;
  const created = await prisma.skill.create({
    data: { name, description: `${DEMO_MARKER} skill` },
  });
  return created.id;
}

async function uniqueSlug(base: string): Promise<string> {
  let slug = slugify(base);
  let n = 0;
  while (true) {
    const candidate = n === 0 ? slug : `${slug}-${n}`;
    const found = await prisma.organization.findUnique({ where: { slug: candidate } });
    if (!found) return candidate;
    // If existing org is our seed (email pattern), reuse
    const owner = await prisma.user.findFirst({
      where: { organization: { slug: candidate }, email: { contains: `@${STUDENT_DOMAIN}` } },
    });
    if (owner) return candidate;
    n++;
    if (n > 50) return `${slug}-${Date.now().toString(36)}`;
  }
}

async function seedAdmin() {
  const email = `admin.seed@${STUDENT_DOMAIN}`;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`  Admin already exists: ${email}`);
    return;
  }
  const passwordHash = await bcrypt.hash("CHANGE_ME_seed_admin", 12);
  await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: "Demo Admin",
      role: "ADMIN",
      status: "ACTIVE",
    },
  });
  console.log(`  Created demo admin: ${email} / CHANGE_ME_seed_admin`);
}

async function seedStudents(count: number) {
  const passwordHash = await bcrypt.hash(STUDENT_PASSWORD, 12);
  let created = 0;
  let skipped = 0;
  for (let i = 0; i < count; i++) {
    const first = FIRST_NAMES[i % FIRST_NAMES.length];
    const last = LAST_NAMES[i % LAST_NAMES.length];
    const email = `${first.toLowerCase()}.${last.toLowerCase()}.student.seed.${i}@${STUDENT_DOMAIN}`;
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) {
      skipped++;
      continue;
    }
    const loc = ZIP_CITIES[i % ZIP_CITIES.length];
    const interests = ["Community Service", "Education", "Environment", "Animals", "Food Assistance"];
    const picked = interests.slice(0, 2 + (i % 3));
    await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: `${first} ${last}`,
        role: "STUDENT",
        status: "ACTIVE",
        studentProfile: {
          create: {
            age: 16 + (i % 10),
            zipCode: loc.zip,
            city: loc.city,
            state: "IL",
            latitude: loc.lat,
            longitude: loc.lng,
            travelDistance: 10 + (i % 20),
            bio: `${DEMO_MARKER} Fictional student demo account for VolunteerMatch testing. Not a real person.`,
            interests: JSON.stringify(picked),
            skills: JSON.stringify(["Teamwork", "Communication"].slice(0, 1 + (i % 2))),
            preferredCategories: JSON.stringify(picked),
            availableDays: JSON.stringify(["Saturday", "Sunday", "Wednesday"].slice(0, 2 + (i % 2))),
            availableTimes: JSON.stringify({ Saturday: ["morning", "afternoon"], Sunday: ["afternoon"] }),
          },
        },
      },
    });
    created++;
  }
  console.log(`  Students created: ${created}, skipped (already exist): ${skipped}`);
  return created;
}

async function seedOrganizations() {
  let orgsCreated = 0;
  let orgsSkipped = 0;
  let oppsCreated = 0;
  let oppsSkipped = 0;

  for (const org of ORGS) {
    const baseSlug = slugify(org.name);
    const email = seedOrgEmail(baseSlug);

    // Idempotent: skip if seed email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
      include: { organization: true },
    });

    let organizationId: string;
    let slug: string;

    if (existingUser?.organization) {
      organizationId = existingUser.organization.id;
      slug = existingUser.organization.slug;
      orgsSkipped++;
      console.log(`  Org exists: ${org.name} (${slug})`);
    } else if (existingUser && !existingUser.organization) {
      // Unusual — user without org; skip to avoid damage
      console.warn(`  Skip ${email}: user exists without organization`);
      orgsSkipped++;
      continue;
    } else {
      slug = await uniqueSlug(org.name);
      // Ensure slug unique email if slug adjusted
      const finalEmail = seedOrgEmail(slug);
      const passwordHash = await bcrypt.hash(normalizeOrgPassword(org.name), 12);

      const user = await prisma.user.create({
        data: {
          email: finalEmail,
          passwordHash,
          name: `${org.name} (Demo)`,
          role: "ORGANIZATION",
          status: "ACTIVE",
          organization: {
            create: {
              name: org.name,
              slug,
              description: org.description,
              mission: org.mission || org.description,
              website: org.website || null,
              phone: org.phone || null,
              email: org.email || finalEmail,
              address: org.address || null,
              city: org.city,
              state: org.state,
              zipCode: org.zipCode,
              latitude: org.latitude ?? null,
              longitude: org.longitude ?? null,
              causes: JSON.stringify([...org.causes, "DEMO_SEED"]),
              orgType: org.orgType || "NONPROFIT",
              verificationStatus: "VERIFIED",
            },
          },
        },
        include: { organization: true },
      });

      organizationId = user.organization!.id;

      await prisma.organizationMember.upsert({
        where: {
          organizationId_userId: {
            organizationId,
            userId: user.id,
          },
        },
        create: {
          organizationId,
          userId: user.id,
          role: "OWNER",
        },
        update: {},
      });

      await prisma.organizationVerification.create({
        data: {
          organizationId,
          status: "VERIFIED",
          website: org.website || null,
          officialEmail: finalEmail,
          address: org.address || null,
          missionExplain: org.mission || org.description,
          evidenceNotes: `${DEMO_MARKER} Seeded from public sources: ${org.sourceNote}`,
          verificationNotes: `${DEMO_MARKER} Auto-verified for demo dataset`,
          reviewedAt: new Date(),
        },
      });

      orgsCreated++;
      console.log(`  Org created: ${org.name} → ${finalEmail} / ${normalizeOrgPassword(org.name)}`);
    }

    // Opportunities — idempotent by title + organizationId
    for (const opp of org.opportunities) {
      const existingOpp = await prisma.volunteerOpportunity.findFirst({
        where: {
          organizationId,
          title: opp.title,
        },
      });
      if (existingOpp) {
        oppsSkipped++;
        continue;
      }

      const categoryIds: string[] = [];
      for (const c of opp.categories) {
        categoryIds.push(await ensureCategory(c));
      }
      const skillData: { skillId: string; isRequired: boolean }[] = [];
      for (const s of opp.skills || []) {
        skillData.push({ skillId: await ensureSkill(s), isRequired: false });
      }

      const desc = `${opp.description}\n\nSource (public): ${opp.sourceUrl}\n${DEMO_MARKER}`;

      await prisma.volunteerOpportunity.create({
        data: {
          organizationId,
          title: opp.title,
          description: desc,
          requirements: opp.requirements
            ? `${opp.requirements}\n${DEMO_MARKER}`
            : `${DEMO_MARKER}`,
          city: opp.city,
          state: opp.state,
          zipCode: opp.zipCode || org.zipCode,
          address: opp.address || org.address || null,
          latitude: opp.latitude ?? org.latitude ?? null,
          longitude: opp.longitude ?? org.longitude ?? null,
          minAge: opp.minAge ?? null,
          maxAge: opp.maxAge ?? null,
          daysOfWeek: opp.daysOfWeek ? JSON.stringify(opp.daysOfWeek) : null,
          startTime: opp.startTime || null,
          endTime: opp.endTime || null,
          spotsAvailable: opp.spotsAvailable ?? 10,
          status: "OPEN",
          categories: {
            create: categoryIds.map((categoryId) => ({ categoryId })),
          },
          requiredSkills: {
            create: skillData,
          },
        },
      });
      oppsCreated++;
    }
  }

  return { orgsCreated, orgsSkipped, oppsCreated, oppsSkipped };
}


async function seedDemoShifts() {
  // Idempotent: create sample shifts for first few seed orgs that have OPEN opps
  const seedOrgs = await prisma.organization.findMany({
    where: {
      user: { email: { endsWith: "@volunteermatch-demo.local" } },
    },
    include: {
      opportunities: { where: { status: "OPEN" }, take: 1 },
    },
    take: 5,
  });

  const students = await prisma.studentProfile.findMany({
    where: { user: { email: { endsWith: "@volunteermatch-demo.local" } } },
    take: 10,
  });

  let shiftsCreated = 0;
  let assignsCreated = 0;

  for (const org of seedOrgs) {
    const opp = org.opportunities[0];
    if (!opp) continue;

    const existing = await prisma.shift.findFirst({
      where: { opportunityId: opp.id, title: "Morning Volunteer Shift" },
    });
    if (existing) continue;

    const nextSat = new Date();
    nextSat.setUTCDate(nextSat.getUTCDate() + ((6 - nextSat.getUTCDay() + 7) % 7 || 7));
    nextSat.setUTCHours(0, 0, 0, 0);

    const shift = await prisma.shift.create({
      data: {
        opportunityId: opp.id,
        title: "Morning Volunteer Shift",
        date: nextSat,
        startTime: "09:00",
        endTime: "11:00",
        description: "[DEMO SEED] Sample morning shift",
        capacity: 8,
        status: "OPEN",
        roles: {
          create: [
            { name: "Food Sorting", description: "Sort and stock donations", capacity: 4 },
            { name: "Check-In", description: "Greet volunteers and guests", capacity: 1 },
            { name: "Donation Intake", description: "Receive incoming donations", capacity: 2 },
          ],
        },
      },
      include: { roles: true },
    });
    shiftsCreated++;

    // Accept applications + assign first few students
    for (let i = 0; i < Math.min(3, students.length); i++) {
      const st = students[i];
      await prisma.application.upsert({
        where: {
          studentId_opportunityId: {
            studentId: st.id,
            opportunityId: opp.id,
          },
        },
        create: {
          studentId: st.id,
          opportunityId: opp.id,
          status: "ACCEPTED",
          message: "[DEMO SEED] auto-accepted for shift demo",
        },
        update: { status: "ACCEPTED" },
      });

      const role = shift.roles[i % shift.roles.length];
      try {
        await prisma.shiftAssignment.create({
          data: {
            shiftId: shift.id,
            roleId: role.id,
            studentId: st.id,
            status: i === 0 ? "CONFIRMED" : "ASSIGNED",
          },
        });
        assignsCreated++;
      } catch {
        // unique violation — already assigned
      }
    }
  }

  console.log(`  Demo shifts created: ${shiftsCreated}, assignments: ${assignsCreated}`);
}

async function main() {
  console.log("====================================================");
  console.log("VolunteerMatch DuPage DEMO SEED (safe / additive)");
  console.log("Does NOT delete or reset existing production data");
  console.log("====================================================");

  console.log("\n[1] Demo admin");
  await seedAdmin();

  console.log("\n[2] Student demo accounts");
  const students = await seedStudents(60);

  console.log("\n[3] Organizations + opportunities");
  const { orgsCreated, orgsSkipped, oppsCreated, oppsSkipped } =
    await seedOrganizations();

  console.log("\n[4] Demo shifts & assignments");
  await seedDemoShifts();

  console.log("\n====================================================");
  console.log("SEED COMPLETE");
  console.log(`  Students created:        ${students}`);
  console.log(`  Organizations created:   ${orgsCreated} (skipped ${orgsSkipped})`);
  console.log(`  Opportunities created:   ${oppsCreated} (skipped ${oppsSkipped})`);
  console.log(`  Student password:        ${STUDENT_PASSWORD}`);
  console.log(`  Org password pattern:    {normalizedname}123`);
  console.log(`  Identify seed rows:      email *@${STUDENT_DOMAIN} or text "${DEMO_MARKER}"`);
  console.log("====================================================");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
