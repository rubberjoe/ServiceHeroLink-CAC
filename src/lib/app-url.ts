/**
 * Canonical production URL for VolunteerMatch on Render.
 * Public product name remains "VolunteerMatch"; hostname includes -mbnl.
 */
export const CANONICAL_PRODUCTION_URL =
  "https://volunteermatch-mbnl.onrender.com";

/**
 * Resolve the public application URL.
 *
 * Priority:
 *   1. NEXT_PUBLIC_APP_URL  (preferred; set at BUILD + runtime on Render)
 *   2. APP_URL              (server-only)
 *   3. NEXTAUTH_URL         (must match public site for auth)
 *   4. Production: CANONICAL_PRODUCTION_URL
 *   5. Development: http://localhost:3000
 */
export function getAppUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.APP_URL ||
    process.env.NEXTAUTH_URL ||
    "";

  const cleaned = raw.trim().replace(/\/$/, "");
  if (cleaned) return cleaned;

  if (process.env.NODE_ENV === "production") {
    return CANONICAL_PRODUCTION_URL;
  }

  return "http://localhost:3000";
}

/** Hostname only, for safe diagnostics (no secrets). */
export function getAppHostname(): string | null {
  try {
    return new URL(getAppUrl()).hostname;
  } catch {
    return null;
  }
}
