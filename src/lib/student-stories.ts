/**
 * Student stories shown on /stories and the home page.
 *
 * Every student here is one of the fictional demo accounts from seed-demo-students.ts
 * (<firstname>@student.edu). The opportunities are real listings from
 * prisma/data/dupage-orgs.json, matched by organization name + title. The stories are
 * illustrative demo content, not real testimonials from these organizations.
 *
 * seedStudentStories() signs each student up for their opportunities and records the
 * completed shifts so their hours show up on the dashboard, hours page and certificates.
 */

export type StorySignup = {
  org: string;
  title: string;
  /** What the student did, in their words */
  role: string;
  /** Number of completed shifts to record */
  shifts: number;
  start: string; // "HH:mm"
  end: string; // "HH:mm"
  day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
};

export type StudentStory = {
  slug: string;
  name: string; // must match a demo student in seed-demo-students.ts
  age: number;
  city: string;
  grade: string;
  color: string; // tailwind gradient classes for the avatar
  emoji: string;
  headline: string;
  quote: string;
  story: string[];
  favoriteMoment: string;
  tip: string;
  signups: StorySignup[];
};

export const STORIES: StudentStory[] = [
  {
    slug: "maya",
    name: "Maya",
    age: 16,
    city: "Wheaton",
    grade: "Junior",
    color: "from-amber-400 to-orange-500",
    emoji: "🐕",
    headline: "From shy dog-walker to the person the shelter calls first",
    quote: "I signed up because I missed having a dog. I stayed because the dogs started recognizing me.",
    story: [
      "Maya swiped right on Dog Walking and Socializing the first night she made an account. Her match was 94% — animals, Saturday mornings, and only 3 miles from home.",
      "A few weeks in, she noticed the Forest Preserve's habitat restoration crew worked the same morning a short bike ride away. Now she walks dogs at 9 and pulls invasive buckthorn at 11.",
      "She's logged more hours than anyone in her grade and used her ServiceHeroLink certificate in her National Honor Society application.",
    ],
    favoriteMoment: "A senior beagle named Biscuit who wouldn't walk for anyone finally trotted the whole loop with me. The staff took a picture.",
    tip: "Pick one thing you love and one thing that's new. The new one surprised me the most.",
    signups: [
      { org: "DuPage County Animal Care & Control", title: "Dog Walking and Socializing", role: "Walked and socialized shelter dogs so they're calmer for adopters", shifts: 8, start: "09:00", end: "11:00", day: "Saturday" },
      { org: "Forest Preserve District of DuPage County", title: "Natural Resources Habitat Restoration", role: "Removed invasive plants and spread native prairie seed", shifts: 4, start: "11:30", end: "14:30", day: "Saturday" },
    ],
  },
  {
    slug: "priya",
    name: "Priya",
    age: 17,
    city: "Naperville",
    grade: "Senior",
    color: "from-violet-500 to-fuchsia-500",
    emoji: "📚",
    headline: "Three places, one goal: helping kids love learning",
    quote: "Every kid I worked with taught me how to explain something a little better.",
    story: [
      "Priya wants to be a teacher, so she used Squad Match to find opportunities with her friends after school. Her first pick was the Naperville Public Library, shelving books and helping with Monday homework hour.",
      "That led to weekend shifts at the DuPage Children's Museum, where she runs the building-blocks table, and Wednesday afternoons with 360 Youth Services' after-school program.",
      "Three organizations, one dashboard. ServiceHeroLink keeps all her shifts in one calendar so nothing overlaps with AP exams.",
    ],
    favoriteMoment: "A second-grader I'd been reading with every Monday read a whole chapter book out loud to me — no help.",
    tip: "Use the calendar export. Three places sounds like a lot until it's all on your phone.",
    signups: [
      { org: "Naperville Public Library", title: "Library Support Volunteer", role: "Shelved books and helped at homework hour", shifts: 6, start: "15:30", end: "17:30", day: "Monday" },
      { org: "DuPage Children's Museum", title: "Exhibit & Family Programs Volunteer", role: "Ran the hands-on building exhibit for families", shifts: 4, start: "10:00", end: "13:00", day: "Saturday" },
      { org: "360 Youth Services", title: "Youth Program Support Volunteer", role: "Helped run after-school activities for middle schoolers", shifts: 5, start: "15:30", end: "17:30", day: "Wednesday" },
    ],
  },
  {
    slug: "diego",
    name: "Diego",
    age: 18,
    city: "Downers Grove",
    grade: "Senior",
    color: "from-emerald-500 to-teal-500",
    emoji: "🥫",
    headline: "He brought his whole soccer team to the food bank",
    quote: "We packed 2,400 meals in one morning. That number still blows my mind.",
    story: [
      "Diego only had one opportunity on his list, and he went all in. Northern Illinois Food Bank's warehouse shift fit his free Saturdays perfectly.",
      "After his first shift he made a squad on ServiceHeroLink and invited his soccer teammates. Squad Match found a Saturday that worked for all eleven of them.",
      "They now go once a month as a team. Their coach counts it as a team-building practice.",
    ],
    favoriteMoment: "Our team beat the warehouse record for boxes packed in a shift. The staff rang a bell for us.",
    tip: "Bring friends. It's way less awkward the first time and way more fun every time after.",
    signups: [
      { org: "Northern Illinois Food Bank", title: "Food Bank Warehouse / Packing Volunteer", role: "Sorted donations and packed meal boxes on the warehouse line", shifts: 6, start: "09:00", end: "12:00", day: "Saturday" },
    ],
  },
  {
    slug: "aisha",
    name: "Aisha",
    age: 17,
    city: "Glen Ellyn",
    grade: "Junior",
    color: "from-sky-500 to-blue-600",
    emoji: "🩺",
    headline: "Testing out a future in healthcare before college",
    quote: "I wanted to know if I actually like helping people when it's hard. Turns out I do.",
    story: [
      "Aisha has wanted to be a nurse since middle school, but she wanted to be sure. ServiceHeroLink matched her with the volunteer program at Central DuPage Hospital, where she greets patients and delivers flowers and mail to rooms.",
      "On quieter weeks she helps at the Glen Ellyn Children's Resource Center, reading with toddlers while their parents attend classes.",
      "Between the two, she's seen both ends of caring for families — and she's applying to nursing programs this fall.",
    ],
    favoriteMoment: "A patient's grandson asked me to help him make a get-well card. It ended up taped to the window for a week.",
    tip: "If you're curious about a career, volunteer near it. It's the best test drive you'll get.",
    signups: [
      { org: "Northwestern Medicine Central DuPage Hospital Volunteers", title: "Hospital Volunteer", role: "Greeted visitors and delivered mail and flowers to patient rooms", shifts: 6, start: "16:00", end: "19:00", day: "Monday" },
      { org: "Glen Ellyn Children's Resource Center", title: "Early Childhood Program Volunteer", role: "Read and played with toddlers during parent classes", shifts: 3, start: "10:00", end: "12:00", day: "Saturday" },
    ],
  },
  {
    slug: "tyler",
    name: "Tyler",
    age: 16,
    city: "Lombard",
    grade: "Sophomore",
    color: "from-rose-500 to-pink-500",
    emoji: "🏀",
    headline: "Game day buddy for the WDSRA basketball league",
    quote: "I thought I'd be helping them play. Mostly they're teaching me how to have fun again.",
    story: [
      "Tyler's younger brother has autism, so the Western DuPage Special Recreation Association already felt familiar. When ServiceHeroLink showed a 96% match for their weekend recreation program, he signed up the same day.",
      "Every Saturday he's a 'game day buddy' in the adaptive basketball league — rebounding, cheering and keeping score.",
      "He's the youngest volunteer on the court, and the athletes have started calling him Coach T.",
    ],
    favoriteMoment: "One of the players hit his first-ever three-pointer and ran over to high-five me before anyone else.",
    tip: "Don't worry about being perfect at it. Just show up with energy.",
    signups: [
      { org: "Western DuPage Special Recreation Association", title: "Recreation Program Volunteer", role: "Game-day buddy in the adaptive basketball league", shifts: 9, start: "10:00", end: "12:00", day: "Saturday" },
    ],
  },
  {
    slug: "marcus",
    name: "Marcus",
    age: 18,
    city: "Wheaton",
    grade: "Senior",
    color: "from-indigo-500 to-slate-700",
    emoji: "🎖️",
    headline: "Honoring his grandpa's service, one event at a time",
    quote: "My grandpa served in the Navy. Spending time with veterans feels like spending time with him.",
    story: [
      "Marcus searched ServiceHeroLink for 'veterans' and found Naperville Responds for Veterans. He helps set up their community events and sits with veterans at the coffee table afterward, listening to their stories.",
      "On weekends he joins the Illinois Prairie Path trail crew, clearing brush and repairing signs along the trail his grandpa used to bike.",
      "He's turning the stories he's heard into a school oral-history project — with permission, of course.",
    ],
    favoriteMoment: "A Korean War veteran showed me the exact spot on a map where he was stationed, then told me it was his first time talking about it in years.",
    tip: "Ask questions and then really listen. People have amazing stories.",
    signups: [
      { org: "Naperville Responds for Veterans", title: "Veteran Outreach & Events Volunteer", role: "Set up community events and spent time with veterans", shifts: 5, start: "13:00", end: "16:00", day: "Sunday" },
      { org: "Illinois Prairie Path", title: "Trail Maintenance Volunteer", role: "Cleared brush and repaired trail signs", shifts: 4, start: "08:30", end: "11:30", day: "Saturday" },
    ],
  },
];

export const STORY_MARKER = "[STORY SEED]";

/** Hours per shift, from "HH:mm" start/end */
export function signupShiftHours(s: Pick<StorySignup, "start" | "end">) {
  const [sh, sm] = s.start.split(":").map(Number);
  const [eh, em] = s.end.split(":").map(Number);
  return Math.max(0, (eh * 60 + em - (sh * 60 + sm)) / 60);
}

export function storyHours(story: StudentStory) {
  return story.signups.reduce((n, s) => n + s.shifts * signupShiftHours(s), 0);
}
