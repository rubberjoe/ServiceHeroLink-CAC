"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { HeartHandshake, Menu, X, LogOut, User, LayoutDashboard } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isStudent = session?.user?.role === "STUDENT";
  const isOrg = session?.user?.role === "ORGANIZATION";
  const isAdmin = session?.user?.role === "ADMIN";

  const links = isAdmin
    ? [
        { href: "/admin", label: "Admin" },
        { href: "/opportunities", label: "Opportunities" },
        { href: "/organizations", label: "Organizations" },
      ]
    : session
    ? isStudent
      ? [
          { href: "/dashboard", label: "Dashboard" },
          { href: "/opportunities", label: "Find Opportunities" },
          { href: "/organizations", label: "Organizations" },
          { href: "/applications", label: "My Applications" },
          { href: "/my-shifts", label: "My Shifts" },
          { href: "/discover", label: "Discover" },
          { href: "/squad", label: "Squad" },
          { href: "/quickstart", label: "Quick start" },
          { href: "/map", label: "Map" },
          { href: "/hours", label: "My Hours" },
          { href: "/profile", label: "Profile" },
        ]
      : [
          { href: "/org-dashboard", label: "Dashboard" },
          { href: "/org-dashboard/opportunities", label: "Opportunities" },
          { href: "/org-dashboard/applications", label: "Applications" },
          { href: "/org-dashboard/schedule", label: "Schedule" },
          { href: "/org-dashboard/checkin", label: "Check-in" },
          { href: "/org-dashboard/impact", label: "Impact" },
          { href: "/org-dashboard/applicants", label: "Applicants" },
          { href: "/org-dashboard/repeat-shifts", label: "Repeat shifts" },
          { href: "/org-dashboard/dayof", label: "Day-of" },
        ]
    : [
        { href: "/opportunities", label: "Browse Opportunities" },
        { href: "/organizations", label: "Organizations" },
        { href: "/about", label: "About" },
        { href: "/login", label: "Log in" },
        { href: "/register", label: "Sign up" },
      ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href={session ? (isStudent ? "/dashboard" : "/org-dashboard") : "/"} className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <HeartHandshake className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold text-slate-900">
            Volunteer<span className="text-brand-600">Match</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "rounded-lg px-3 py-2 text-sm font-medium transition",
                pathname === link.href || pathname.startsWith(link.href + "/")
                  ? "bg-brand-50 text-brand-700"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              {link.label}
            </Link>
          ))}
          {session && (
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="ml-2 flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </button>
          )}
        </nav>

        <button
          type="button"
          className="md:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "rounded-lg px-3 py-2.5 text-sm font-medium",
                  pathname === link.href
                    ? "bg-brand-50 text-brand-700"
                    : "text-slate-700 hover:bg-slate-50"
                )}
              >
                {link.label}
              </Link>
            ))}
            {session && (
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
