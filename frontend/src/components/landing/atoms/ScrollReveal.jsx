"use client";

import { useEffect, useRef, useState } from "react";

/**
 * [Atomic Design: ATOM - Landing]
 * ScrollReveal - GPU-accelerated (transform & opacity) scroll entrance using
 * IntersectionObserver with prefers-reduced-motion support and full cleanup.
 * Content remains visible in SSR HTML for search engine indexing.
 */
export default function ScrollReveal({
  children,
  className = "",
  delay = 0,
}) {
  const ref = useRef(null);
  const [hasEntered, setHasEntered] = useState(true);
  const [isArmed, setIsArmed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return undefined;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      return undefined;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      return undefined;
    }

    setIsArmed(true);
    setHasEntered(false);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setHasEntered(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const motionClass = isArmed
    ? hasEntered
      ? "translate-y-0 opacity-100"
      : "translate-y-5 opacity-0"
    : "";

  return (
    <div
      ref={ref}
      style={isArmed && delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`transition-[transform,opacity] duration-500 ease-out motion-reduce:transform-none motion-reduce:opacity-100 motion-reduce:transition-none ${motionClass} ${className}`}
    >
      {children}
    </div>
  );
}
