import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Clock, MapPin, Quote, Sparkles, Star, Lightbulb, Building2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Reveal } from "@/components/Reveal";
import { CountUp } from "@/components/CountUp";
import { prisma } from "@/lib/prisma";
import { STORIES, signupShiftHours, storyHours, type StudentStory } from "@/lib/student-stories";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Student stories",
  description: "How students found volunteer opportunities that fit them — and what happened next.",
};

type Live = { hours: number; oppIds: Record<string, string> };

/** Hours and opportunity links from the database, when it's reachable and seeded. */
async function loadLive(): Promise<Record<string, Live>> {
  const out: Record<string, Live> = {};
  try {
    await Promise.all(
      STORIES.map(async (story) => {
        const profile = await prisma.studentProfile.findFirst({
          where: { user: { email: `${story.name.toLowerCase()}@student.edu` } },
          select: { volunteerHours: { select: { hours: true } } },
        });
        const opps = await prisma.volunteerOpportunity.findMany({
          where: { OR: story.signups.map((s) => ({ title: s.title, organization: { name: s.org } })) },
          select: { id: true, title: true, organization: { select: { name: true } } },
        });
        out[story.slug] = {
          hours: profile?.volunteerHours.reduce((n, h) => n + h.hours, 0) ?? 0,
          oppIds: Object.fromEntries(opps.map((o) => [`${o.organization.name}|${o.title}`, o.id])),
        };
      })
    );
  } catch {
    // No database: the page still works from the story content alone
  }
  return out;
}

export default async function StoriesPage() {
  const live = await loadLive();
  const hoursFor = (s: StudentStory) => Math.round(Math.max(live[s.slug]?.hours ?? 0, storyHours(s)));
  const totalHours = STORIES.reduce((n, s) => n + hoursFor(s), 0);
  const totalSignups = STORIES.reduce((n, s) => n + s.signups.length, 0);
  const orgCount = new Set(STORIES.flatMap((s) => s.signups.map((x) => x.org))).size;

  return (
    <div className="min-h-screen">
      <Navbar />

      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-800 to-brand-950 text-white">
        <div className="blob left-[-80px] top-[-60px] h-72 w-72 bg-emerald-400" aria-hidden="true" />
        <div className="blob bottom-[-100px] right-[-40px] h-80 w-80 bg-sky-400 [animation-delay:-6s]" aria-hidden="true" />
        <div className="relative mx-auto max-w-5xl px-4 py-14 text-center sm:px-6 sm:py-20">
          <p className="fade-up inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm backdrop-blur">
            <Sparkles className="h-4 w-4" aria-hidden="true" /> Student stories
          </p>
          <h1 className="word-rise mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
            {"Real shifts. Real people. ".split(" ").filter(Boolean).map((w, i) => (
              <span key={i} style={{ "--i": i } as React.CSSProperties}>{w}&nbsp;</span>
            ))}
            <span className="text-shimmer" style={{ "--i": 4 } as React.CSSProperties}>Real&nbsp;</span>
            <span className="text-shimmer" style={{ "--i": 5 } as React.CSSProperties}>impact.</span>
          </h1>
          <p className="fade-up mx-auto mt-4 max-w-2xl text-base text-brand-100 sm:text-lg [animation-delay:0.4s]">
            Meet six students who found their fit on ServiceHeroLink — some went all in on one place, others
            split their time across two or three.
          </p>
          <dl className="mx-auto mt-10 grid max-w-2xl grid-cols-3 gap-3 sm:gap-6">
            {[
              [totalHours, "hours given"],
              [totalSignups, "sign-ups"],
              [orgCount, "organizations"],
            ].map(([n, label], i) => (
              <div key={label} className="fade-up rounded-2xl bg-white/10 px-2 py-4 backdrop-blur sm:px-4" style={{ animationDelay: `${0.5 + i * 0.1}s` }}>
                <dd className="text-2xl font-bold tabular-nums sm:text-4xl"><CountUp to={n as number} /></dd>
                <dt className="mt-1 text-xs text-white/75 sm:text-sm">{label}</dt>
              </div>
            ))}
          </dl>
          {/* Jump links */}
          <nav aria-label="Stories" className="mt-8 flex flex-wrap justify-center gap-2">
            {STORIES.map((s, i) => (
              <a
                key={s.slug}
                href={`#${s.slug}`}
                className="fade-up inline-flex items-center gap-1.5 rounded-full bg-white/10 py-1.5 pl-1.5 pr-3 text-sm font-medium backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/20"
                style={{ animationDelay: `${0.7 + i * 0.06}s` }}
              >
                <span className={`flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br text-xs ${s.color}`}>{s.emoji}</span>
                {s.name}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="mx-auto max-w-5xl space-y-10 overflow-x-clip px-4 py-12 sm:space-y-14 sm:px-6 sm:py-16">
        {STORIES.map((story, idx) => (
          <StoryCard key={story.slug} story={story} hours={hoursFor(story)} oppIds={live[story.slug]?.oppIds ?? {}} flip={idx % 2 === 1} />
        ))}

        <Reveal variant="zoom" className="rounded-3xl bg-gradient-to-r from-brand-600 to-brand-800 px-6 py-10 text-center text-white sm:px-12">
          <h2 className="text-2xl font-bold sm:text-3xl">Your story starts with one shift</h2>
          <p className="mx-auto mt-2 max-w-xl text-brand-100">Tell us what you care about and when you&apos;re free. We&apos;ll find the fit.</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/register?role=student" className="shine pulse-soft inline-flex items-center justify-center gap-2 rounded-lg bg-white px-6 py-3 font-semibold text-brand-700 shadow-lg">
              Start mine <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/opportunities" className="inline-flex items-center justify-center rounded-lg border border-white/40 bg-white/10 px-6 py-3 font-semibold backdrop-blur transition hover:bg-white/20">
              Browse opportunities
            </Link>
          </div>
        </Reveal>

        <p className="text-center text-xs text-slate-500">
          These students are fictional demo accounts and their stories are illustrative examples. The organizations and
          opportunities are real DuPage County listings; the organizations have not reviewed or endorsed these stories.
        </p>
      </div>
    </div>
  );
}

function StoryCard({ story, hours, oppIds, flip }: { story: StudentStory; hours: number; oppIds: Record<string, string>; flip: boolean }) {
  const maxHours = Math.max(...story.signups.map((s) => s.shifts * signupShiftHours(s)));
  return (
    <Reveal as="article" id={story.slug} variant={flip ? "right" : "left"} className="scroll-mt-24 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="grid md:grid-cols-5">
        {/* Profile column */}
        <div className={`relative bg-gradient-to-br p-6 text-white sm:p-8 md:col-span-2 ${story.color} ${flip ? "md:order-2" : ""}`}>
          <div className="float-slow flex h-20 w-20 items-center justify-center rounded-full bg-white/20 text-4xl shadow-inner ring-4 ring-white/30 backdrop-blur" aria-hidden="true">
            {story.emoji}
          </div>
          <h2 className="mt-4 text-2xl font-bold">{story.name}</h2>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-white/85">
            <MapPin className="h-4 w-4" aria-hidden="true" /> {story.age} · {story.grade} · {story.city}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/15 p-3 backdrop-blur">
              <p className="text-2xl font-bold tabular-nums"><CountUp to={hours} /></p>
              <p className="text-xs text-white/80">hours</p>
            </div>
            <div className="rounded-xl bg-white/15 p-3 backdrop-blur">
              <p className="text-2xl font-bold tabular-nums">{story.signups.length}</p>
              <p className="text-xs text-white/80">{story.signups.length === 1 ? "opportunity" : "opportunities"}</p>
            </div>
          </div>
          <blockquote className="mt-6 text-lg font-medium leading-snug">
            <Quote className="mb-1 h-6 w-6 opacity-70" aria-hidden="true" />
            {story.quote}
          </blockquote>
        </div>

        {/* Story column */}
        <div className="p-6 sm:p-8 md:col-span-3">
          <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">{story.headline}</h3>
          <div className="mt-4 space-y-3 text-slate-600">
            {story.story.map((p, i) => <p key={i}>{p}</p>)}
          </div>

          <h4 className="mt-8 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Signed up for
          </h4>
          <ol className="relative mt-3 space-y-4 border-l-2 border-slate-100 pl-6">
            {story.signups.map((s, i) => {
              const h = s.shifts * signupShiftHours(s);
              const id = oppIds[`${s.org}|${s.title}`];
              return (
                <li key={s.title + s.org} className="relative">
                  <span
                    className={`dot-pop absolute -left-[33px] top-1 h-4 w-4 rounded-full border-2 border-white bg-gradient-to-br shadow ${story.color}`}
                    style={{ "--i": i } as React.CSSProperties}
                    aria-hidden="true"
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                    {id ? (
                      <Link href={`/opportunities/${id}`} className="font-semibold text-slate-900 hover:text-brand-700 hover:underline">{s.title}</Link>
                    ) : (
                      <span className="font-semibold text-slate-900">{s.title}</span>
                    )}
                    <span className="flex items-center gap-1 text-sm tabular-nums text-slate-500">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" /> {h % 1 ? h.toFixed(1) : h} hrs · {s.shifts} shifts
                    </span>
                  </div>
                  <p className="flex items-center gap-1.5 text-sm text-slate-500">
                    <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> {s.org}
                  </p>
                  <p className="mt-1 text-sm text-slate-700">{s.role}</p>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                    <div className={`bar-fill h-full rounded-full bg-gradient-to-r ${story.color}`} style={{ width: `${(h / maxHours) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-amber-50 p-4">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-amber-800"><Star className="h-4 w-4" aria-hidden="true" /> Favorite moment</p>
              <p className="mt-1 text-sm text-amber-900/80">{story.favoriteMoment}</p>
            </div>
            <div className="rounded-2xl bg-brand-50 p-4">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-brand-800"><Lightbulb className="h-4 w-4" aria-hidden="true" /> {story.name}&apos;s tip</p>
              <p className="mt-1 text-sm text-brand-900/80">{story.tip}</p>
            </div>
          </div>
        </div>
      </div>
    </Reveal>
  );
}
