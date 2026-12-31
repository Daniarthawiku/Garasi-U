"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";

const LANDING_NAV_ITEMS = [
  { label: "Features", href: "#features" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "FAQ", href: "#faq" },
];

/**
 * [Atomic Design: ORGANISM - Landing]
 * LandingNavbar - Single-line sticky navigation bar (72px desktop height)
 * for unauthenticated visitors on the public GarasiU landing page.
 */
export default function LandingNavbar() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    if (!isMobileOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsMobileOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileOpen]);

  return (
    <header className="telemetry-glass sticky top-0 z-30 h-[72px] border-b border-line-subtle bg-surface-base/85 backdrop-blur-md">
      <div className="mx-auto flex h-full w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="GarasiU Home"
          className="flex shrink-0 items-center rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action"
        >
          <Image
            src="/img/garasiu-wordmark.png"
            alt="GarasiU"
            width={140}
            height={40}
            priority
            className="h-8 w-auto object-contain"
          />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          {LANDING_NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="whitespace-nowrap font-body text-sm font-medium text-ink-secondary transition-colors duration-200 hover:text-ink-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action rounded px-1 py-1"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/sign-in"
            className="inline-flex h-10 cursor-pointer items-center justify-center whitespace-nowrap rounded border border-line-bright bg-surface-raised px-4 font-heading text-sm font-semibold text-ink-primary no-underline transition-all duration-200 hover:border-action hover:text-action active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action"
          >
            Enter Garage
          </Link>
          <Link
            href="/sign-up"
            className="inline-flex h-10 cursor-pointer items-center justify-center whitespace-nowrap rounded bg-action px-4 font-heading text-sm font-semibold text-canvas no-underline transition-all duration-200 hover:bg-action-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
          >
            Open Garage
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setIsMobileOpen((prev) => !prev)}
          aria-expanded={isMobileOpen}
          aria-controls="landing-mobile-menu"
          aria-label={isMobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded border border-line-subtle bg-surface-raised text-ink-primary transition-colors hover:border-line-bright focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action md:hidden"
        >
          {isMobileOpen ? (
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          )}
        </button>
      </div>

      {isMobileOpen && (
        <div
          id="landing-mobile-menu"
          className="border-b border-line-subtle bg-surface-base px-4 py-4 shadow-card-auth md:hidden"
        >
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-1 pb-4"
          >
            {LANDING_NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileOpen(false)}
                className="rounded px-3 py-2.5 font-body text-sm font-medium text-ink-secondary transition-colors hover:bg-surface-raised hover:text-ink-primary"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-2.5 border-t border-line-subtle pt-4">
            <Link
              href="/sign-in"
              onClick={() => setIsMobileOpen(false)}
              className="inline-flex h-11 w-full items-center justify-center rounded border border-line-bright bg-surface-raised px-4 font-heading text-sm font-semibold text-ink-primary no-underline transition-colors hover:border-action"
            >
              Enter Garage
            </Link>
            <Link
              href="/sign-up"
              onClick={() => setIsMobileOpen(false)}
              className="inline-flex h-11 w-full items-center justify-center rounded bg-action px-4 font-heading text-sm font-semibold text-canvas no-underline transition-colors hover:bg-action-hover"
            >
              Open Garage
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
