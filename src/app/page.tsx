import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { HeroSlideshow } from "@/components/HeroSlideshow";
import { HeroStats } from "@/components/HeroStats";
import { ImpactMap } from "@/components/ImpactMap";

export const dynamic = "force-dynamic";
import {
  HeartHandshake,
  Search,
  Users,
  Calendar,
  MapPin,
  ArrowRight,
  Sparkles,
  Hand,
  Wand2,
  QrCode,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-brand-800 text-white">
        <HeroSlideshow />
        {/* Green tint over the blurred photos keeps the text readable */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600/55 via-brand-700/60 to-brand-900/70" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PHBhdGggZD0iTTM2IDM0djItaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6bTAtNHYyaDJ2LTJoLTJ6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-40" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="fade-up absolute right-8 top-1/2 hidden w-[380px] -translate-y-1/2 xl:block" aria-hidden="true">
          <div className="float-slow rounded-2xl bg-white p-5 text-slate-900 shadow-2xl ring-1 ring-black/5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">Example match</p>
            <div className="mt-2 flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold">Saturday Pantry Sorting</p>
                <p className="text-sm text-slate-500">Example Food Pantry · 4.2 mi away</p>
              </div>
              <span className="relative inline-flex h-14 w-14 items-center justify-center">
                <svg viewBox="0 0 36 36" className="h-14 w-14 -rotate-90">
                  <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3" className="stroke-slate-200" />
                  <circle cx="18" cy="18" r="15.5" fill="none" strokeWidth="3" strokeLinecap="round" strokeDasharray="89.6 100" className="stroke-brand-600" />
                </svg>
                <span className="absolute text-xs font-bold">92%</span>
              </span>
            </div>
            <ul className="mt-3 space-y-1.5 text-sm text-slate-700">
              <li>✓ Matches your interest in food assistance</li>
              <li>✓ Free on Saturday mornings</li>
              <li>✓ Within your travel distance</li>
              <li>✓ You meet the age requirement</li>
            </ul>
          </div>
        </div>

          <div className="max-w-3xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm backdrop-blur">
              <Sparkles className="h-4 w-4" />
              Smart matching for students
            </div>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Find volunteer opportunities that actually fit you
            </h1>
            <p className="mt-6 text-lg text-brand-100 sm:text-xl">
              VolunteerMatch connects students with opportunities based on your
              interests, skills, schedule, age, and location — with real match
              scores so you know why each one is a good fit.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-base font-semibold text-brand-700 shadow-lg transition hover:bg-brand-50"
              >
                Get started free
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/opportunities"
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-base font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Browse opportunities
              </Link>
            </div>
          </div>
        </div>
            <div className="relative mx-auto max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
        <HeroStats />
      </div>
      </section>

      <ImpactMap />

      {/* What makes it different */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="text-center text-sm font-semibold uppercase tracking-widest text-brand-600">New ways to volunteer</p>
          <h2 className="mt-2 text-center text-3xl font-bold text-slate-900">Built for how students actually decide</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Wand2, title: "Describe yourself, done", desc: "Type one sentence about what you like and when you're free. AI fills in your profile.", href: "/quickstart" },
              { icon: Hand, title: "Swipe to match", desc: "Swipe right on opportunities you like. Each card shows a chart of why it fits you.", href: "/discover" },
              { icon: Users, title: "Squad match", desc: "Add friends and see opportunities that fit everyone's schedule, age and interests.", href: "/squad" },
              { icon: QrCode, title: "Certificates you can prove", desc: "Make a certificate of your verified hours. Its QR code lets a school check it in seconds.", href: "/certificate" },
            ].map((f) => (
              <Link key={f.title} href={f.href} className="group rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 p-6 transition duration-200 hover:-translate-y-1 hover:border-brand-300 hover:shadow-lg">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-brand-600 text-white shadow-md shadow-brand-600/30 transition group-hover:scale-110">
                  <f.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand-700">Try it <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-slate-900">
            Built for people who want to make a difference
          </h2>
          <p className="mt-3 text-lg text-slate-600">
            No more endless scrolling through listings that don’t match your life.
          </p>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Search,
              title: "Smart Matching",
              desc: "Every opportunity gets a real match percentage based on your profile — interests, skills, days, distance, and more.",
            },
            {
              icon: MapPin,
              title: "Location Aware",
              desc: "Enter your ZIP code and travel range. See approximate distances without sharing your exact address.",
            },
            {
              icon: Calendar,
              title: "Fits Your Schedule",
              desc: "Tell us your available days and times. We only recommend opportunities that work with your life.",
            },
            {
              icon: Users,
              title: "Track Your Impact",
              desc: "Apply, get accepted, log hours, and keep a history of everything you’ve contributed.",
            },
          ].map((f) => (
            <div key={f.title} className="card p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-brand-100 text-brand-600">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>


      {/* Sample match demo */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Real match scores, not random numbers
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-600">
              VolunteerMatch scores every opportunity against your profile — interests, skills,
              schedule, age, and distance — then explains why it matched.
            </p>
          </div>
          <div className="mx-auto mt-10 max-w-md rounded-xl border border-slate-200 bg-slate-50 p-6 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-slate-900">STEM Tutoring for Middle Schoolers</h3>
                <p className="text-sm text-slate-500">TechBridge Youth · New York, NY</p>
              </div>
              <span className="badge match-high text-sm font-bold">92% Match</span>
            </div>
            <ul className="mt-4 space-y-1.5 text-sm text-slate-600">
              <li className="flex gap-1.5"><span className="text-brand-500">✓</span> Matches your interest in STEM</li>
              <li className="flex gap-1.5"><span className="text-brand-500">✓</span> You have the required Tutoring skill</li>
              <li className="flex gap-1.5"><span className="text-brand-500">✓</span> Available on Saturday</li>
              <li className="flex gap-1.5"><span className="text-brand-500">✓</span> 4.2 miles away</li>
              <li className="flex gap-1.5"><span className="text-brand-500">✓</span> You meet the age requirement</li>
            </ul>
            <p className="mt-4 text-xs text-slate-500">
              Example for a volunteer with STEM interests, tutoring skill, and Saturday availability near ZIP 10001.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-gradient-to-r from-brand-600 to-brand-800 px-8 py-12 text-center text-white sm:px-16">
            <HeartHandshake className="mx-auto h-12 w-12 opacity-90" />
            <h2 className="mt-4 text-2xl font-bold sm:text-3xl">
              Ready to start volunteering?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-brand-100">
              Create a free student account in under two minutes. Organizations
              can post opportunities and manage applications right away.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-4">
              <Link
                href="/register?role=student"
                className="rounded-lg bg-white px-6 py-3 text-base font-semibold text-brand-700 shadow transition hover:bg-brand-50"
              >
                I’m a volunteer
              </Link>
              <Link
                href="/register?role=organization"
                className="rounded-lg border border-white/40 bg-white/10 px-6 py-3 text-base font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                I’m an organization
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-slate-50 py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-slate-500">
          <p>© {new Date().getFullYear()} VolunteerMatch. Built to connect people with meaningful service.</p>
          <p className="mt-2 space-x-3">
            <a href="/about" className="text-brand-600 hover:underline">About</a>
            <a href="/privacy" className="text-brand-600 hover:underline">Privacy</a>
            <a href="/opportunities" className="text-brand-600 hover:underline">Browse</a>
          </p>
        </div>
      </footer>
    </div>
  );
}
