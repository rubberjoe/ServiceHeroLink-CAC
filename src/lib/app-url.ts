/**
 * Canonical public application URL.
 *
 * Priority:
 *   1. NEXT_PUBLIC_APP_URL  (preferred; set at BUILD time for client + server)
 *   2. APP_URL              (server-only alternative)
 *   3. NEXTAUTH_URL         (auth canonical URL; must match public site)
 *   4. localhost            (local dev only — never a production host)
 *
 * Never hard-code a Render or production hostname here.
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
    // Missing config in production — do not invent a host
    console.warn(
      "[app-url] NEXT_PUBLIC_APP_URL / NEXTAUTH_URL not set in production"
    );
  }

  return "http://localhost:3000";
}

/** Hostname only, for safe diagnostics (no secrets). */
export function getAppHostname(): string | null {
  try {
    const url = getAppUrl();
    return new URL(url).hostname;
  } catch {
    return null;
  }
}
