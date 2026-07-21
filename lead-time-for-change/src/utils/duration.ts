import type { DisplayUnit, SourceUnit } from "../types";

const SECONDS_PER: Record<SourceUnit, number> = {
  seconds: 1,
  minutes: 60,
  hours: 3600,
  days: 86400,
};

/** Convert a value stored in `unit` into canonical seconds. */
export function toSeconds(value: number, unit: SourceUnit): number {
  return value * SECONDS_PER[unit];
}

/** Convert canonical seconds into the requested unit. */
export function fromSeconds(seconds: number, unit: SourceUnit): number {
  return seconds / SECONDS_PER[unit];
}

type Scaled = { value: number; unit: SourceUnit; unitLabel: string };

const UNIT_LABEL: Record<SourceUnit, string> = {
  seconds: "sec",
  minutes: "min",
  hours: "hr",
  days: "days",
};

/**
 * Pick the most human-readable unit for a duration in seconds.
 * Automatically steps down from days → hours → minutes → seconds so a
 * value always reads in the largest unit where it is still >= 1.
 */
export function autoScale(seconds: number): Scaled {
  const abs = Math.abs(seconds);
  let unit: SourceUnit;
  if (abs >= SECONDS_PER.days) unit = "days";
  else if (abs >= SECONDS_PER.hours) unit = "hours";
  else if (abs >= SECONDS_PER.minutes) unit = "minutes";
  else unit = "seconds";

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

/**
 * Expanded, multi-part breakdown (e.g. "2d 3h 12m").
 * Useful for tooltips where precision matters more than brevity.
 */
export function formatDurationLong(seconds: number | null | undefined): string {
  if (seconds == null || !Number.isFinite(seconds)) return "—";
  if (seconds === 0) return "0s";

  let remaining = Math.round(Math.abs(seconds));
  const sign = seconds < 0 ? "-" : "";
  const parts: string[] = [];

  const days = Math.floor(remaining / SECONDS_PER.days);
  remaining -= days * SECONDS_PER.days;
  const hours = Math.floor(remaining / SECONDS_PER.hours);
  remaining -= hours * SECONDS_PER.hours;
  const minutes = Math.floor(remaining / SECONDS_PER.minutes);
  remaining -= minutes * SECONDS_PER.minutes;
  const secs = remaining;

  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  if (secs || parts.length === 0) parts.push(`${secs}s`);

  return sign + parts.slice(0, 3).join(" ");
}
