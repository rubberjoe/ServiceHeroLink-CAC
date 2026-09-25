/**
 * Canonical public app URL.
 * Prefer NEXT_PUBLIC_APP_URL, then NEXTAUTH_URL, then request-relative paths.
 */
export function getAppUrl(): string {
  const explicit =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.APP_URL ||
    process.env.NEXTAUTH_URL;
  if (explicit) {
    return explicit.replace(/\/$/, "");
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/\/$/, "")}`;
  }
  // Development fallback — never hard-code production host in source
  return "http://localhost:3000";
}
