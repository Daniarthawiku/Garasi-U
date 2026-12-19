"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Fuel, Gauge, LogOut, Menu, Wrench, X } from "lucide-react";
import { navLinks as defaultNavLinks } from "@/data/garageData";
import { authApi } from "@/lib/api";

const NAV_ROUTE_ICONS = {
  "/fuel-log": Fuel,
  "/service-log": Wrench,
};

function NavRouteIcon({ href }) {
  const IconComponent = NAV_ROUTE_ICONS[href] || Gauge;
  return (
    <IconComponent
      strokeWidth={1.75}
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
    />
  );
}

/**
 * [Atomic Design: ORGANISM - Shared]
 * Header - Rivian Web Cockpit navigation bar with dynamic usePathname() active pill state,
 * primary/secondary CTA hierarchy, and a compact 64px mobile bar with slide-down drawer.
 */
export default function Header({
  navLinks = defaultNavLinks,
  activeHref,
  ctaLabel = "Add Vehicle",
  mobileCtaLabel = "Add Vehicle",
  onCtaClick,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [openPathname, setOpenPathname] = useState(null);

  const currentPath = pathname || activeHref || "/";
  const isMobileMenuOpen = openPathname === currentPath;

  const isRouteActive = (href) => {
    if (href === "/") {
      return currentPath === "/";
    }
    return currentPath === href || currentPath.startsWith(`${href}/`);
  };

  useEffect(() => {
    if (!isMobileMenuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpenPathname(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      setOpenPathname(null);
      await authApi.logout();
    } finally {
      router.push("/auth");
      router.refresh();
    }
  };

  const handleToggleMenu = () => {
    setOpenPathname((prev) => (prev === currentPath ? null : currentPath));
  };

  const handleMobileAddVehicle = () => {
    setOpenPathname(null);
    if (onCtaClick) onCtaClick();
  };

  return (
    <header className="telemetry-glass sticky top-0 z-30 h-20 border-b border-[#263040] bg-[#0D1117]/85 backdrop-blur-md print:hidden">
      <div className="mx-auto flex h-full w-full max-w-[1440px] items-center justify-between gap-3 px-4 md:px-14">
        {/* Left: Geometric Automotive Brand Mark + Monospace Telemetry Badge */}
        <div className="flex items-center gap-2">
          <Image
            src="/img/garasiu-wordmark.png"
            alt="GARASIU"
            width={140}
            height={80}
            sizes="(max-width: 640px) 140px, 64px"
            preload
            className="h-16 w-auto object-contain transition-opacity duration-200 group-hover:opacity-85 sm:h-8"
          />
        </div>

        {/* Center: Segmented Pill Container for Desktop Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 rounded-full border border-[#263040] bg-[#0A0D12] p-1 md:flex"
        >
          {navLinks.map((link) => {
            const isActive = isRouteActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-1.5 font-body text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] motion-reduce:transition-none ${isActive
                  ? "border-[#263040] bg-[#161B22] text-[#F1F5F9] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                  : "border-transparent text-[#94A3B8] hover:bg-[#161B22]/50 hover:text-[#F1F5F9]"
                  }`}
              >
                <NavRouteIcon href={link.href} />
                <span>{link.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_rgba(56,189,248,0.7)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Desktop Primary / Secondary CTA Hierarchy */}
        <div className="hidden shrink-0 items-center gap-2.5 md:flex">
          <button
            type="button"
            id="btn-add-vehicle"
            onClick={onCtaClick}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg bg-[#38BDF8] px-3.5 py-2 font-heading text-xs font-bold text-[#0A0D12] shadow-[0_2px_12px_rgba(56,189,248,0.2)] transition-all duration-200 hover:bg-[#60CDFC] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1117] motion-reduce:transition-none"
          >
            <span>{ctaLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            title="Sign out from GarasiU"
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#263040] bg-transparent px-3 py-2 font-mono text-xs font-medium text-[#94A3B8] transition-all duration-200 hover:border-[#EF4444]/50 hover:bg-[#EF4444]/10 hover:text-[#EF4444] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1117] disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none"
          >
            <LogOut strokeWidth={1.75} aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{isLoggingOut ? "Signing out..." : "Logout"}</span>
          </button>
        </div>

        {/* Right (Mobile): Compact "+ Vehicle" Quick CTA + Hamburger Toggle */}
        <div className="flex shrink-0 items-center gap-2 md:hidden">
          <button
            type="button"
            id="btn-add-vehicle-mobile"
            onClick={handleMobileAddVehicle}
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#38BDF8] px-2.5 py-1.5 font-heading text-xs font-bold text-[#0A0D12] shadow-[0_2px_10px_rgba(56,189,248,0.2)] transition-all duration-200 hover:bg-[#60CDFC] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1117] motion-reduce:transition-none"
          >
            <span>{mobileCtaLabel}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleMenu}
            aria-label={
              isMobileMenuOpen
                ? "Close navigation menu"
                : "Open navigation menu"
            }
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation-drawer"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#263040] bg-[#161B22]/90 text-[#F1F5F9] transition-colors hover:border-[#38BDF8]/50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0D1117] motion-reduce:transition-none"
          >
            {isMobileMenuOpen ? (
              <X strokeWidth={2} aria-hidden="true" className="h-4 w-4" />
            ) : (
              <Menu strokeWidth={2} aria-hidden="true" className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Slide-Down Navigation Drawer */}
      <div
        id="mobile-navigation-drawer"
        data-mobile-drawer
        aria-hidden={!isMobileMenuOpen}
        className={`telemetry-glass absolute inset-x-0 top-full origin-top border-b border-[#263040] bg-[#0D1117]/95 px-4 py-4 backdrop-blur-md transition-all duration-200 ease-out motion-reduce:transition-none md:hidden ${isMobileMenuOpen
          ? "pointer-events-auto translate-y-0 opacity-100 shadow-2xl"
          : "pointer-events-none invisible -translate-y-2 opacity-0"
          }`}
      >
        <div className="mb-2.5 flex items-center justify-between px-1">
          <span className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#64748B] uppercase">
            Telemetry Routes
          </span>
          <span className="font-mono text-[10px] text-[#38BDF8]">
            {currentPath}
          </span>
        </div>

        <nav
          aria-label="Mobile navigation"
          className="flex flex-col gap-1.5 rounded-xl border border-[#263040] bg-[#0A0D12] p-1.5"
        >
          {navLinks.map((link) => {
            const isActive = isRouteActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                tabIndex={isMobileMenuOpen ? 0 : -1}
                aria-current={isActive ? "page" : undefined}
                onClick={() => setOpenPathname(null)}
                className={`flex min-h-[44px] items-center justify-between rounded-lg border px-3.5 py-2.5 font-body text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] ${isActive
                  ? "border-[#263040] bg-[#161B22] text-[#F1F5F9]"
                  : "border-transparent text-[#94A3B8] hover:bg-[#161B22]/60 hover:text-[#F1F5F9]"
                  }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  <NavRouteIcon href={link.href} />
                  <span>{link.label}</span>
                </span>
                {isActive && (
                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-[#38BDF8] uppercase">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 rounded-full bg-[#38BDF8] shadow-[0_0_8px_rgba(56,189,248,0.7)]"
                    />
                    Active
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-3 border-t border-[#263040] pt-3">
          <button
            type="button"
            tabIndex={isMobileMenuOpen ? 0 : -1}
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#263040] bg-transparent px-3.5 py-2.5 font-mono text-xs font-semibold text-[#94A3B8] transition-colors hover:border-[#EF4444]/50 hover:bg-[#EF4444]/10 hover:text-[#EF4444] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <LogOut strokeWidth={1.75} aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>{isLoggingOut ? "Signing out..." : "Logout"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
