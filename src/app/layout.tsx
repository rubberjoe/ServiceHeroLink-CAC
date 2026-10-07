import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { SiteBackground } from "@/components/SiteBackground";
import { getAppUrl } from "@/lib/app-url";

const appUrl = getAppUrl();

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "VolunteerMatch — Find Volunteer Opportunities That Fit You",
    template: "%s — VolunteerMatch",
  },
  description:
    "Connect with volunteer opportunities that match your interests, skills, schedule, and location. Real match scores explained.",
  icons: {
    icon: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <SiteBackground />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
