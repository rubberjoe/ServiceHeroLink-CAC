import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "TBD";
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatTime(time: string | null | undefined): string {
  if (!time) return "";
  const [h, m] = time.split(":");
  const hour = parseInt(h, 10);
  const ampm = hour >= 12 ? "PM" : "AM";
  const h12 = hour % 12 || 12;
  return `${h12}:${m || "00"} ${ampm}`;
}

export const INTERESTS = [
  "STEM",
  "Animals",
  "Sports",
  "Environment",
  "Education",
  "Food Assistance",
  "Senior Assistance",
  "Community Service",
  "Arts",
  "Healthcare",
  "Technology",
  "Youth Mentoring",
  "Library",
  "Music",
];

export const SKILLS = [
  "Tutoring",
  "Mentoring",
  "Coding",
  "Robotics",
  "Public Speaking",
  "Event Planning",
  "First Aid",
  "Cooking",
  "Gardening",
  "Animal Care",
  "Teaching",
  "Photography",
  "Graphic Design",
  "Writing",
  "Sports Coaching",
  "Music Instruction",
  "Tech Support",
  "Customer Service",
  "Fundraising",
  "Translation",
];

export const CATEGORIES = [
  "STEM",
  "Education",
  "Environment",
  "Animals",
  "Food & Hunger",
  "Seniors",
  "Youth & Children",
  "Arts & Culture",
  "Health & Wellness",
  "Community Development",
  "Sports & Recreation",
  "Disaster Relief",
];

export const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export const TIME_SLOTS = ["morning", "afternoon", "evening"];

/**
 * National value of one volunteer hour, from Independent Sector and the Do Good Institute
 * (2026 release, based on 2025 data): https://independentsector.org/research/value-of-volunteer-time/
 * Update this each April when the new figure comes out.
 */
export const VOLUNTEER_HOUR_VALUE = 36.14;
