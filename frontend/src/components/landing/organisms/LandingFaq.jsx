"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

/**
 * [Atomic Design: ORGANISM - Landing]
 * LandingFaq - Accessible FAQ accordion keeping all answer markup in SSR HTML
 * so search crawlers can index every answer alongside FAQPage JSON-LD.
 */
export default function LandingFaq({ items = [] }) {
  const [openIndex, setOpenIndex] = useState(0);

  const handleToggle = (idx) => {
    setOpenIndex((prev) => (prev === idx ? -1 : idx));
  };

  return (
    <div className="flex flex-col gap-3">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `faq-panel-${idx}`;
        const buttonId = `faq-trigger-${idx}`;

        return (
          <div
            key={item.question}
            className="rounded-lg border border-line-subtle bg-surface-raised/70 transition-colors duration-200 hover:border-line-bright"
          >
            <h3 className="m-0">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => handleToggle(idx)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 rounded-lg px-5 py-4 text-left font-heading text-base font-semibold text-ink-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action"
              >
                <span>{item.question}</span>
                <ChevronDown
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className={`h-5 w-5 shrink-0 text-action transition-transform duration-200 motion-reduce:transition-none ${
                    isOpen ? "rotate-180" : "rotate-0"
                  }`}
                />
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out motion-reduce:transition-none ${
                isOpen
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <p className="max-w-[65ch] px-5 pb-5 font-body text-sm leading-relaxed text-ink-secondary">
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
