import type { DisplayUnit, SourceUnit } from "../types";

/** Seconds-per-unit for the units data can be *stored* in. */
const SOURCE_SECONDS: Record<SourceUnit, number> = {
  seconds: 1,
  minutes: 60,
  hours: 3600,
  days: 86400,
};

/**
 * Seconds-per-unit for every unit the UI can *display*. Weeks/months/years let
 * very large durations stay readable. Months = 30d, years = 365d (calendar
 * approximations, standard for lead-time reporting).
 */
const DISPLAY_SECONDS: Record<Exclude<DisplayUnit, "auto">, number> = {
  seconds: 1,
  minutes: 60,
  hours: 3600,
  days: 86400,
  weeks: 604800,
  months: 2592000,
  years: 31536000,
};

const UNIT_LABEL: Record<Exclude<DisplayUnit, "auto">, string> = {
  seconds: "sec",
  minutes: "min",
  hours: "hr",
  days: "days",
  weeks: "wk",
  months: "mo",
  years: "yr",
};

/** Convert a value stored in `unit` into canonical seconds. */
export function toSeconds(value: number, unit: SourceUnit): number {
  return value * SOURCE_SECONDS[unit];
}

/** Convert canonical seconds into any display unit. */
export function fromSeconds(
  seconds: number,
  unit: Exclude<DisplayUnit, "auto">
): number {
  return seconds / DISPLAY_SECONDS[unit];
}

type Scaled = { value: number; unit: Exclude<DisplayUnit, "auto">; unitLabel: string };

// Largest → smallest, so auto-scaling picks the biggest unit where value >= 1.
const AUTO_ORDER: Exclude<DisplayUnit, "auto">[] = [
  "years",
  "months",
  "weeks",
  "days",
  "hours",
  "minutes",
  "seconds",
];

/**
 * Pick the most human-readable unit for a duration in seconds.
 * Scales dynamically across the full range: from seconds up to years, so both
 * tiny (45 sec) and huge (5.7 yr) lead times read naturally.
 */
export function autoScale(seconds: number): Scaled {
  const abs = Math.abs(seconds);
  const unit =
    AUTO_ORDER.find((u) => abs >= DISPLAY_SECONDS[u]) ?? "seconds";
  return {
    value: fromSeconds(seconds, unit),
    unit,
    unitLabel: UNIT_LABEL[unit],
  };
}

function roundSmart(value: number): string {
  const abs = Math.abs(value);
  if (abs === 0) return "0";
  if (abs >= 100) return value.toFixed(0);
  if (abs >= 10) return value.toFixed(1);
  return value.toFixed(2).replace(/\.?0+$/, "");
}

/**
 * Format a duration (in seconds) as a compact string.
 * When `display` is "auto" the unit is chosen dynamically by magnitude;
 * otherwise the value is rendered in the forced unit.
 */
export function formatDuration(
  seconds: number | null | undefined,
  display: DisplayUnit = "auto"
): string {
  if (seconds == null || !Number.isFinite(seconds)) return "—";
  if (seconds === 0) return "0 sec";

  if (display === "auto") {
    const scaled = autoScale(seconds);
    return `${roundSmart(scaled.value)} ${scaled.unitLabel}`;
  }

  const value = fromSeconds(seconds, display);
  return `${roundSmart(value)} ${UNIT_LABEL[display]}`;
}

// Long-form breakdown units (skip weeks/months to avoid ambiguity).
const LONG_PARTS: { unit: Exclude<DisplayUnit, "auto">; short: string }[] = [
  { unit: "years", short: "y" },
  { unit: "days", short: "d" },
  { unit: "hours", short: "h" },
  { unit: "minutes", short: "m" },
  { unit: "seconds", short: "s" },
];

/**
 * Expanded, multi-part breakdown (e.g. "5y 251d", "2d 3h 12m").
 * Useful for tooltips where precision matters more than brevity.
 */
export function formatDurationLong(seconds: number | null | undefined): string {
  if (seconds == null || !Number.isFinite(seconds)) return "—";
  if (seconds === 0) return "0s";

  let remaining = Math.round(Math.abs(seconds));
  const sign = seconds < 0 ? "-" : "";
  const parts: string[] = [];

  for (const { unit, short } of LONG_PARTS) {
    const size = DISPLAY_SECONDS[unit];
    const amount = Math.floor(remaining / size);
    if (amount > 0) {
      parts.push(`${amount}${short}`);
      remaining -= amount * size;
    }
  }

  if (parts.length === 0) parts.push("0s");
  return sign + parts.slice(0, 3).join(" ");
}
