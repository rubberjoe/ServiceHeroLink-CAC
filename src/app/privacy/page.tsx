import { Navbar } from "@/components/Navbar";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — VolunteerMatch",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1>
        <p className="mt-2 text-sm text-slate-500">Last updated: September 2026</p>

        <div className="prose mt-8 space-y-6 text-slate-700">
          <p>
            VolunteerMatch helps people find volunteer opportunities that fit their interests,
            skills, schedule, and location. We collect only what we need to make matching work.
          </p>

          <h2 className="text-xl font-semibold text-slate-900">What we collect</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Account info: name, email, and password (stored hashed)</li>
            <li>Profile: age, ZIP code (not street address), interests, skills, available days</li>
            <li>Applications and volunteer hour records you submit</li>
            <li>Organization details if you create an organization account</li>
          </ul>

          <h2 className="text-xl font-semibold text-slate-900">How we use it</h2>
          <p>
            We use your profile to calculate match scores and show relevant opportunities.
            Organizations see limited profile information only when you apply.
            We do not sell your data.
          </p>

          <h2 className="text-xl font-semibold text-slate-900">Location</h2>
          <p>
            We use ZIP codes to estimate distance — never exact street addresses.
            Other users and organizations never see your full address through VolunteerMatch.
          </p>

          <h2 className="text-xl font-semibold text-slate-900">Young volunteers</h2>
          <p>
            VolunteerMatch is intended for users 13 and older. If you are under 18, we ask
            that a parent or guardian is aware of your volunteering activity.
          </p>

          <h2 className="text-xl font-semibold text-slate-900">Contact</h2>
          <p>
            Questions about privacy? Email the site operator listed on the About page.
          </p>
        </div>
      </main>
    </div>
  );
}
