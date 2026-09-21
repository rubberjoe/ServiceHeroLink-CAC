"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { CATEGORIES, DAYS_OF_WEEK, SKILLS } from "@/lib/utils";

export default function NewOpportunityPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "",
    description: "",
    requirements: "",
    city: "",
    state: "",
    zipCode: "",
    startDate: "",
    startTime: "09:00",
    endTime: "12:00",
    daysOfWeek: [] as string[],
    spotsAvailable: 10,
    minAge: 14,
    maxAge: "",
    categories: [] as string[],
    requiredSkills: [] as string[],
    preferredSkills: [] as string[],
    questions: "" as string,
  });

  if (status === "unauthenticated") {
    router.push("/login");
    return null;
  }

  function toggle(arr: string[], item: string) {
    return arr.includes(item) ? arr.filter((x) => x !== item) : [...arr, item];
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/opportunities/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        maxAge: form.maxAge ? parseInt(form.maxAge) : null,
        applicationQuestions: form.questions
          ? form.questions.split("\n").filter(Boolean)
          : [],
        skills: [
          ...form.requiredSkills.map((s) => ({ name: s, required: true })),
          ...form.preferredSkills.map((s) => ({ name: s, required: false })),
        ],
      }),
    });

    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Failed to create");
      return;
    }
    router.push("/org-dashboard");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold text-slate-900">
          Create Opportunity
        </h1>
        <form onSubmit={handleSubmit} className="mt-8 space-y-6">
          {error && (
            <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="card space-y-4 p-6">
            <div>
              <label className="label" htmlFor="title">Title *</label>
              <input
                id="title"
                className="input"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div>
              <label className="label" htmlFor="description">Description *</label>
              <textarea
                id="description"
                className="input min-h-[120px]"
                required
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
              />
            </div>
            <div>
              <label className="label" htmlFor="requirements">Requirements</label>
              <textarea
                id="requirements"
                className="input min-h-[80px]"
                value={form.requirements}
                onChange={(e) =>
                  setForm({ ...form, requirements: e.target.value })
                }
              />
            </div>
          </div>

          <div className="card space-y-4 p-6">
            <h2 className="font-semibold">Location & Schedule</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor="city">City</label>
                <input
                  id="city"
                  className="input"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </div>
              <div>
                <label className="label" htmlFor="state">State</label>
                <input
                  id="state"
                  className="input"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                />
              </div>
              <div>
                <label className="label" htmlFor="zipCode">ZIP</label>
                <input
                  id="zipCode"
                  className="input"
                  pattern="[0-9]{5}"
                  maxLength={5}
                  title="Enter a 5-digit ZIP code"
                  value={form.zipCode}
                  onChange={(e) =>
                    setForm({ ...form, zipCode: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor="startDate">Start date</label>
                <input
                  id="startDate"
                  type="date"
                  className="input"
                  min={new Date().toISOString().split("T")[0]}
                  value={form.startDate}
                  onChange={(e) =>
                    setForm({ ...form, startDate: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="label" htmlFor="startTime">Start time</label>
                <input
                  id="startTime"
                  type="time"
                  className="input"
                  value={form.startTime}
                  onChange={(e) =>
                    setForm({ ...form, startTime: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="label" htmlFor="endTime">End time</label>
                <input
                  id="endTime"
                  type="time"
                  className="input"
                  value={form.endTime}
                  onChange={(e) =>
                    setForm({ ...form, endTime: e.target.value })
                  }
                />
              </div>
            </div>
            <div>
              <label className="label">Days of week</label>
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        daysOfWeek: toggle(form.daysOfWeek, d),
                      })
                    }
                    className={`rounded-full px-3 py-1 text-sm ${
                      form.daysOfWeek.includes(d)
                        ? "bg-brand-600 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {d.slice(0, 3)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="card space-y-4 p-6">
            <h2 className="font-semibold">Details</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label" htmlFor="spotsAvailable">Spots available</label>
                <input
                  id="spotsAvailable"
                  type="number"
                  className="input"
                  min={1}
                  value={form.spotsAvailable}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      spotsAvailable: parseInt(e.target.value) || 10,
                    })
                  }
                />
              </div>
              <div>
                <label className="label" htmlFor="minAge">Min age</label>
                <input
                  id="minAge"
                  type="number"
                  className="input"
                  min={13}
                  value={form.minAge}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      minAge: parseInt(e.target.value) || 14,
                    })
                  }
                />
              </div>
              <div>
                <label className="label" htmlFor="maxAge">Max age (optional)</label>
                <input
                  id="maxAge"
                  type="number"
                  className="input"
                  min={13}
                  value={form.maxAge}
                  onChange={(e) =>
                    setForm({ ...form, maxAge: e.target.value })
                  }
                />
              </div>
            </div>
            <div>
              <label className="label">Categories</label>
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        categories: toggle(form.categories, c),
                      })
                    }
                    className={`rounded-full px-3 py-1 text-sm ${
                      form.categories.includes(c)
                        ? "bg-brand-600 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label">Required skills</label>
              <div className="flex flex-wrap gap-2">
                {SKILLS.slice(0, 12).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() =>
                      setForm({
                        ...form,
                        requiredSkills: toggle(form.requiredSkills, s),
                      })
                    }
                    className={`rounded-full px-3 py-1 text-sm ${
                      form.requiredSkills.includes(s)
                        ? "bg-amber-500 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="label" htmlFor="questions">
                Application questions (one per line)
              </label>
              <textarea
                id="questions"
                className="input min-h-[80px]"
                placeholder="What experience do you have?&#10;Why do you want to volunteer?"
                value={form.questions}
                onChange={(e) =>
                  setForm({ ...form, questions: e.target.value })
                }
              />
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Creating..." : "Create Opportunity"}
          </button>
        </form>
      </main>
    </div>
  );
}
