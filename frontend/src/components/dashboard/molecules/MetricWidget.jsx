import { Car, CreditCard, Fuel, ShieldCheck } from "lucide-react";

const ICON_VARIANTS = {
  cyan: "text-[#38BDF8] border-[#38BDF8]/25 bg-[#38BDF8]/10",
  danger: "text-[#EF4444] border-[#EF4444]/25 bg-[#EF4444]/10",
  warning: "text-[#F59E0B] border-[#F59E0B]/25 bg-[#F59E0B]/10",
  optimal: "text-[#10B981] border-[#10B981]/25 bg-[#10B981]/10",
};

const BADGE_VARIANTS = {
  optimal: "bg-[#10B981]/10 border-[#10B981]/25 text-[#10B981]",
  neutral: "bg-[#0A0D12]/80 border-[#263040] text-[#94A3B8]",
  danger: "bg-[#EF4444]/10 border-[#EF4444]/25 text-[#EF4444]",
  warning: "bg-[#F59E0B]/10 border-[#F59E0B]/25 text-[#F59E0B]",
};

const VALUE_VARIANTS = {
  default: "text-[#F1F5F9]",
  danger: "text-[#EF4444]",
  warning: "text-[#F59E0B]",
  optimal: "text-[#10B981]",
};

const TOP_ACCENT_BARS = {
  cyan: "from-[#38BDF8]/70 via-[#38BDF8]/20 to-transparent",
  optimal: "from-[#10B981]/70 via-[#10B981]/20 to-transparent",
  danger: "from-[#EF4444]/80 via-[#EF4444]/25 to-transparent",
  warning: "from-[#F59E0B]/75 via-[#F59E0B]/20 to-transparent",
  none: "",
};

const TELEMETRY_ICONS = {
  fuel: Fuel,
  health: ShieldCheck,
  spend: CreditCard,
  fleet: Car,
};

function TelemetryIcon({ type }) {
  const IconComponent = TELEMETRY_ICONS[type] || Car;
  return (
    <IconComponent
      strokeWidth={1.75}
      aria-hidden="true"
      className="h-3.5 w-3.5 sm:h-4 sm:w-4"
    />
  );
}

/**
 * [Atomic Design: MOLECULE - Dashboard]
 * MetricWidget - Bento telemetry KPI card with Lucide telemetry icons and responsive sizing.
 */
export default function MetricWidget({
  label,
  compactLabel,
  iconType = "fleet",
  iconVariant = "cyan",
  topAccent = "none",
  value,
  prefix,
  unit,
  valueVariant = "default",
  badge,
  isLoading = false,
  className = "",
}) {
  const accentGradient = TOP_ACCENT_BARS[topAccent] || "";

  return (
    <article
      className={`group relative flex min-h-[132px] flex-col justify-between overflow-hidden rounded-xl border border-[#263040] bg-[#161B22] p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#3B475C] hover:shadow-[0_12px_30px_rgba(0,0,0,0.35)] motion-reduce:transition-none sm:min-h-[148px] sm:p-5 ${className}`}
    >
      {accentGradient && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${accentGradient}`}
        />
      )}

      <div className="flex items-center justify-between gap-1.5 sm:gap-2">
        <span className="truncate font-mono text-[9.5px] font-bold tracking-[0.04em] text-[#94A3B8] uppercase sm:text-[11px] sm:tracking-[0.1em]">
          {compactLabel ? (
            <>
              <span className="sm:hidden">{compactLabel}</span>
              <span className="hidden sm:inline">{label}</span>
            </>
          ) : (
            label
          )}
        </span>
        <div
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none sm:h-7 sm:w-7 ${
            ICON_VARIANTS[iconVariant] || ICON_VARIANTS.cyan
          }`}
        >
          <TelemetryIcon type={iconType} />
        </div>
      </div>

      <div className="my-2 sm:my-3">
        {isLoading ? (
          <div className="h-8 w-24 animate-pulse rounded-md bg-[#263040]/70 motion-reduce:animate-none" />
        ) : (
          <h2
            className={`flex flex-wrap items-baseline gap-1.5 font-mono text-2xl font-bold leading-none tracking-tight sm:text-[30px] xl:text-[34px] ${
              VALUE_VARIANTS[valueVariant] || VALUE_VARIANTS.default
            }`}
          >
            {prefix && (
              <span className="font-mono text-sm font-semibold text-[#94A3B8] sm:text-base">
                {prefix}
              </span>
            )}
            <span>{value}</span>
            {unit && (
              <span className="font-mono text-xs font-medium text-[#94A3B8] normal-case sm:text-sm">
                {unit}
              </span>
            )}
          </h2>
        )}
      </div>

      {badge && (
        <div className="mt-auto border-t border-[#263040]/80 pt-2">
          <div
            className={`inline-flex max-w-full items-center gap-1.5 truncate rounded-md border px-2 py-1 font-mono text-[9.5px] font-medium sm:px-2.5 sm:text-[11px] ${
              BADGE_VARIANTS[badge.variant ?? "neutral"]
            }`}
            title={badge.text}
          >
            <span className="truncate">{badge.text}</span>
          </div>
        </div>
      )}
    </article>
  );
}
