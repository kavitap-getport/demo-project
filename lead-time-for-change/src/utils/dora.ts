/**
 * DORA "Lead Time for Changes" performance tiers.
 * Thresholds follow the DORA / State of DevOps buckets:
 *   Elite  : < 1 day
 *   High   : 1 day – 1 week
 *   Medium : 1 week – 1 month
 *   Low    : > 1 month
 */
export type DoraTier = "Elite" | "High" | "Medium" | "Low";

const DAY = 86400;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;

export function classifyDora(averageSeconds: number): DoraTier {
  if (averageSeconds < DAY) return "Elite";
  if (averageSeconds < WEEK) return "High";
  if (averageSeconds < MONTH) return "Medium";
  return "Low";
}

/** Class-local color hue name used to style the tier badge (see App.css). */
export const TIER_HUE: Record<DoraTier, string> = {
  Elite: "green",
  High: "lime",
  Medium: "gold",
  Low: "red",
};

export const TIER_DESCRIPTION: Record<DoraTier, string> = {
  Elite: "Less than one day",
  High: "Less than one week",
  Medium: "Less than one month",
  Low: "More than one month",
};
