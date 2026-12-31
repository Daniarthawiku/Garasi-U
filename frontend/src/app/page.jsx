import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Car,
  FileText,
  Wrench,
} from "lucide-react";
import ScrollReveal from "@/components/landing/atoms/ScrollReveal";
import LandingFaq from "@/components/landing/organisms/LandingFaq";
import LandingNavbar from "@/components/landing/organisms/LandingNavbar";
import NeonGridBeams from "@/components/shared/atoms/NeonGridBeams";
import Footer from "@/components/shared/organisms/Footer";

export const metadata = {
  alternates: {
    canonical: "/",
  },
};

const WORKFLOW_STEPS = [
  {
    icon: Car,
    title: "Park Your Rides",
    description:
      "Line up your cars and bikes on the grid with engine specs and starting odometer readings. Every build gets its own bay.",
  },
  {
    icon: Wrench,
    title: "Log Fuel & Pit Stops",
    description:
      "Drop in workshop visits and fuel fills manually, or paste your shop receipt and let AI handle the heavy lifting.",
  },
  {
    icon: FileText,
    title: "Watch the Gauges",
    description:
      "Review km/L charts, cost per kilometer, and upcoming part changes from one dashboard. Lights green, keep pushing.",
  },
];

const FAQ_ITEMS = [
  {
    question: "What is GarasiU?",
    answer:
      "GarasiU is a digital garage built for drivers and riders who live life one kilometer at a time. It brings your service history, full-to-full fuel efficiency, and component wear tracking into one cockpit.",
  },
  {
    question: "Can I track both cars and motorcycles?",
    answer:
      "For sure. Bring the whole lineup on daily commuters, weekend cars, and two-wheelers under one account, and swap between bays across the Dashboard, Fuel Log, and Service History.",
  },
  {
    question: "How does full-to-full fuel tracking work?",
    answer:
      "Every time you top off the tank and punch in your latest odometer reading, GarasiU crunches your distance, real km/L, and fuel cost per kilometer. Pure telemetry, zero guesswork.",
  },
  {
    question: "How does AI help log a service?",
    answer:
      "Just paste a quick note or raw workshop receipt. Our AI crew maps part names, service categories, costs, and dates straight into the form as a draft. You give it the green light before anything gets saved.",
  },
  {
    question: "Can I print or export my service history to PDF?",
    answer:
      "Yes. Open Service History and hit Export PDF or Print to turn every oil change and wrench turn into a clean, Rust-eze-free logbook ready for resale or your next pit stop.",
  },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.answer,
    },
  })),
};

export default function LandingPage() {
  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <NeonGridBeams gridSize={32} fixed />

      <LandingNavbar />

      <main className="relative z-10 flex-1">
        {/* Section 1: Asymmetric Split Hero */}
        <section
          aria-label="GarasiU introduction"
          className="relative"
        >
          <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 pt-10 pb-14 sm:px-6 md:pt-16 md:pb-20 lg:grid-cols-12 lg:gap-12 lg:px-8">
            <div className="flex flex-col items-start gap-6 lg:col-span-6">
              <p className="font-mono text-xs font-semibold tracking-[0.16em] text-action uppercase">
                PIT WALL // DIGITAL GARAGE
              </p>

              <h1 className="font-heading text-4xl leading-[1.08] font-extrabold tracking-tight text-ink-primary sm:text-5xl lg:text-[52px]">
                One cockpit. Every pit stop, tank, and mile dialed in.
              </h1>

              <p className="max-w-[54ch] font-body text-base leading-relaxed text-ink-secondary">
                Log every wrench turn, nail your real full-to-full km/L, and
                catch wear before you ever see a warning light. Whether it&apos;s
                a daily driver, a two-wheeler, or a ten-second build.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-lg border border-line-subtle bg-surface-base shadow-card-auth">
                <Image
                  src="/img/landing/hero-garage.jpg"
                  alt="Dark minimalist automotive garage with cool blue architectural lighting for GarasiU"
                  width={1280}
                  height={720}
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="aspect-[16/10] h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Asymmetric 4-Cell Bento Feature Grid */}
        <section
          id="features"
          aria-labelledby="features-heading"
          className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8"
        >
          <ScrollReveal className="mb-12 max-w-2xl">
            <h2
              id="features-heading"
              className="font-heading text-3xl leading-[1.15] font-bold tracking-tight text-ink-primary sm:text-4xl"
            >
              Your entire pit wall on one screen.
            </h2>
            <p className="mt-3 max-w-[60ch] font-body text-base leading-relaxed text-ink-secondary">
              Built for drivers and riders who&apos;d rather turn wrenches than
              wrestle messy spreadsheets.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Cell 1 (7 cols) - Photography visual */}
            <ScrollReveal className="lg:col-span-7">
              <article className="flex h-full flex-col overflow-hidden rounded-lg border border-line-subtle bg-surface-raised transition-colors duration-200 hover:border-line-bright">
                <div className="overflow-hidden border-b border-line-subtle bg-surface-base">
                  <Image
                    src="/img/landing/service-workshop.jpg"
                    alt="Precision torque wrench, socket rail, and steel brake rotor on a dark workshop bench"
                    width={1280}
                    height={720}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="aspect-[16/9] h-auto w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.02] motion-reduce:transform-none"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-center p-6 sm:p-8">
                  <h3 className="font-heading text-xl font-bold text-ink-primary">
                    Digital Service Logbook
                  </h3>
                  <p className="mt-2 max-w-[55ch] font-body text-sm leading-relaxed text-ink-secondary">
                    Every pit stop on the record. Service dates, shops, costs,
                    and odometer readings locked in one clean archive. Export to
                    PDF or print it out whenever you need to prove your ride was
                    treated like a champion.
                  </p>
                </div>
              </article>
            </ScrollReveal>

            {/* Cell 2 (5 cols) - AI Receipt visual */}
            <ScrollReveal delay={80} className="lg:col-span-5">
              <article className="flex h-full flex-col overflow-hidden rounded-lg border border-line-subtle bg-surface-raised transition-colors duration-200 hover:border-line-bright">
                <div className="overflow-hidden border-b border-line-subtle bg-surface-base">
                  <Image
                    src="/img/landing/new-receipt.webp"
                    alt="Scanned workshop receipt with cyan laser highlight showing AI service extraction"
                    width={960}
                    height={1280}
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="aspect-square h-auto w-full object-cover object-[50%_51%] transition-transform duration-500 ease-out hover:scale-[1.02] motion-reduce:transform-none"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-center p-6 sm:p-8">
                  <h3 className="font-heading text-xl font-bold text-ink-primary">
                    AI Receipt Quick-Fill
                  </h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-ink-secondary">
                    Skip typing box by box. Paste a workshop receipt or quick
                    note and let our AI pit crew sort parts, service categories,
                    and total costs straight into the form. Faster than Guido
                    swapping four tires.
                  </p>
                </div>
              </article>
            </ScrollReveal>

            {/* Cell 3 (5 cols) - Component Wear Tracker visual */}
            <ScrollReveal delay={120} className="lg:col-span-5">
              <article className="flex h-full flex-col overflow-hidden rounded-lg border border-line-subtle bg-surface-raised transition-colors duration-200 hover:border-line-bright">
                <div className="overflow-hidden border-b border-line-subtle bg-surface-base">
                  <Image
                    src="/img/landing/wear-tracker.webp"
                    alt="Dark performance car in a garage with engine oil, filter, and brake pad wear telemetry indicators"
                    width={960}
                    height={1280}
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="aspect-[4/3] h-auto w-full object-cover object-[50%_56%] transition-transform duration-500 ease-out hover:scale-[1.02] motion-reduce:transform-none"
                  />
                </div>

                <div className="flex flex-1 flex-col justify-center p-6 sm:p-8">
                  <h3 className="font-heading text-xl font-bold text-ink-primary">
                    Component Wear Tracker
                  </h3>
                  <p className="mt-2 font-body text-sm leading-relaxed text-ink-secondary">
                    Know where your engine oil, filters, and brake pads stand
                    based on real kilometer intervals. Box, box before minor
                    wear turns into a roadside DNF.
                  </p>
                </div>
              </article>
            </ScrollReveal>

            {/* Cell 4 (7 cols) - Photography visual */}
            <ScrollReveal delay={160} className="lg:col-span-7">
              <article className="flex h-full flex-col overflow-hidden rounded-lg border border-line-subtle bg-surface-raised transition-colors duration-200 hover:border-line-bright">
                <div className="overflow-hidden border-b border-line-subtle bg-surface-base">
                  <Image
                    src="/img/landing/fuel-analytics.jpg"
                    alt="Night refueling close-up with metallic fuel nozzle for GarasiU full-to-full analytics"
                    width={1280}
                    height={720}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="aspect-[16/9] h-auto w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.02] motion-reduce:transform-none"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-center p-6 sm:p-8">
                  <h3 className="font-heading text-xl font-bold text-ink-primary">
                    Full-to-Full Fuel Analytics
                  </h3>
                  <p className="mt-2 max-w-[55ch] font-body text-sm leading-relaxed text-ink-secondary">
                    Flo&apos;s V8 Cafe fills the tank. GarasiU tracks every
                    drop. Calculate exact km/L and fuel cost per kilometer from
                    fill to fill, and watch your efficiency stint by stint.
                  </p>
                </div>
              </article>
            </ScrollReveal>
          </div>
        </section>

        {/* Section 3: Architectural 3-Column Workflow Strip (No Cards) */}
        <section
          id="how-it-works"
          aria-labelledby="how-it-works-heading"
          className="border-y border-line-subtle bg-surface-base/75"
        >
          <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 md:py-24 lg:px-8">
            <ScrollReveal className="max-w-2xl">
              <p className="font-mono text-xs font-semibold tracking-[0.16em] text-action uppercase">
                Pit Strategy
              </p>
              <h2
                id="how-it-works-heading"
                className="mt-3 font-heading text-3xl leading-[1.15] font-bold tracking-tight text-ink-primary sm:text-4xl"
              >
                Roll into your garage in three steps.
              </h2>
            </ScrollReveal>

            <div className="mt-12 grid grid-cols-1 gap-10 border-t border-line-subtle pt-10 md:grid-cols-3 md:gap-8">
              {WORKFLOW_STEPS.map((step, idx) => {
                const StepIcon = step.icon;
                return (
                  <ScrollReveal key={step.title} delay={idx * 80}>
                    <div className="flex flex-col items-start gap-4">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded border border-line-subtle bg-surface-raised text-action">
                        <StepIcon
                          className="h-5 w-5"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </div>
                      <h3 className="font-heading text-lg font-bold text-ink-primary">
                        {step.title}
                      </h3>
                      <p className="max-w-[38ch] font-body text-sm leading-relaxed text-ink-secondary">
                        {step.description}
                      </p>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 4: Accessible SEO FAQ Section */}
        <section
          id="faq"
          aria-labelledby="faq-heading"
          className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 md:py-24 lg:px-8"
        >
          <ScrollReveal className="mb-10">
            <h2
              id="faq-heading"
              className="font-heading text-3xl leading-[1.15] font-bold tracking-tight text-ink-primary sm:text-4xl"
            >
              Frequently asked questions.
            </h2>
            <p className="mt-3 max-w-[60ch] font-body text-base leading-relaxed text-ink-secondary">
              Quick checks from the pit wall before you fire up the ignition in
              GarasiU.
            </p>
          </ScrollReveal>

          <ScrollReveal delay={80}>
            <LandingFaq items={FAQ_ITEMS} />
          </ScrollReveal>
        </section>

        {/* Section 5: Focused Closing CTA Band */}
        <section
          aria-labelledby="cta-heading"
          className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 lg:px-8"
        >
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-lg border border-line-subtle bg-surface-raised px-6 py-12 sm:px-12 sm:py-16">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-action/50 to-transparent"
              />

              <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
                <div className="max-w-xl">
                  <h2
                    id="cta-heading"
                    className="font-heading text-2xl leading-[1.2] font-bold tracking-tight text-ink-primary sm:text-3xl"
                  >
                    Lights out. Ready to own every mile?
                  </h2>
                  <p className="mt-3 font-body text-sm leading-relaxed text-ink-secondary sm:text-base">
                    Create a free account today and keep every oil change, wear
                    alert, and tank of fuel locked in one garage, built to go the
                    distance.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/sign-in"
                    className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded bg-action px-6 font-heading text-sm font-semibold text-canvas no-underline transition-all duration-200 hover:bg-action-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 focus-visible:ring-offset-surface-raised"
                  >
                    <span>Enter Garage</span>
                    <ArrowRight
                      className="h-4 w-4 shrink-0"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>

                  <Link
                    href="/sign-up"
                    className="inline-flex h-11 cursor-pointer items-center justify-center whitespace-nowrap rounded border border-line-bright bg-surface-base px-6 font-heading text-sm font-semibold text-ink-primary no-underline transition-all duration-200 hover:border-action hover:text-action active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-action"
                  >
                    Open Garage
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
