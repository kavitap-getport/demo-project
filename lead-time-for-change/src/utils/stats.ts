import type { Entity, PluginConfig } from "../types";
import { toSeconds } from "./duration";

export type LeadTimeStats = {
  count: number;
  averageSeconds: number;
  medianSeconds: number;
  p90Seconds: number;
  minSeconds: number;
  maxSeconds: number;
  /** Fraction (0-1) of samples within the SLO target; null when no target. */
  withinTargetRatio: number | null;
};

export type HistogramBucket = {
  label: string;
  count: number;
  /** Upper bound of the bucket in seconds (Infinity for the last bucket). */
  upperSeconds: number;
};

export type GroupStat = {
  group: string;
  count: number;
  averageSeconds: number;
};

function percentile(sortedAsc: number[], p: number): number {
  if (sortedAsc.length === 0) return 0;
  if (sortedAsc.length === 1) return sortedAsc[0];
  const rank = (p / 100) * (sortedAsc.length - 1);
  const low = Math.floor(rank);
  const high = Math.ceil(rank);
  if (low === high) return sortedAsc[low];
  const weight = rank - low;
  return sortedAsc[low] * (1 - weight) + sortedAsc[high] * weight;
}

/** Extract finite lead-time samples (in seconds) from entities. */
export function extractSamples(
  entities: Entity[],
  config: PluginConfig
): number[] {
  const samples: number[] = [];
  for (const entity of entities) {
    const raw = entity.properties?.[config.leadTimeProperty];
    const value = typeof raw === "number" ? raw : Number(raw);
    if (Number.isFinite(value) && value >= 0) {
      samples.push(toSeconds(value, config.sourceUnit));
    }
  }
  return samples;
}

export function computeStats(
  samples: number[],
  targetHours: number | null
): LeadTimeStats {
  if (samples.length === 0) {
    return {
      count: 0,
      averageSeconds: 0,
      medianSeconds: 0,
      p90Seconds: 0,
      minSeconds: 0,
      maxSeconds: 0,
      withinTargetRatio: null,
    };
  }

  const sorted = [...samples].sort((a, b) => a - b);
  const sum = sorted.reduce((acc, v) => acc + v, 0);

  let withinTargetRatio: number | null = null;
  if (targetHours != null && targetHours > 0) {
    const targetSeconds = targetHours * 3600;
    const within = sorted.filter((v) => v <= targetSeconds).length;
    withinTargetRatio = within / sorted.length;
  }

  return {
    count: sorted.length,
    averageSeconds: sum / sorted.length,
    medianSeconds: percentile(sorted, 50),
    p90Seconds: percentile(sorted, 90),
    minSeconds: sorted[0],
    maxSeconds: sorted[sorted.length - 1],
    withinTargetRatio,
  };
}

const HISTOGRAM_EDGES_SECONDS: { label: string; upper: number }[] = [
  { label: "< 1h", upper: 3600 },
  { label: "1-8h", upper: 8 * 3600 },
  { label: "8-24h", upper: 24 * 3600 },
  { label: "1-3d", upper: 3 * 86400 },
  { label: "3-7d", upper: 7 * 86400 },
  { label: "1-4w", upper: 4 * 604800 },
  { label: "1-3mo", upper: 3 * 2592000 },
  { label: "3-12mo", upper: 12 * 2592000 },
  { label: "> 1y", upper: Infinity },
];

export function buildHistogram(samples: number[]): HistogramBucket[] {
  const buckets: HistogramBucket[] = HISTOGRAM_EDGES_SECONDS.map((edge) => ({
    label: edge.label,
    upperSeconds: edge.upper,
    count: 0,
  }));

  for (const value of samples) {
    const idx = HISTOGRAM_EDGES_SECONDS.findIndex((edge) => value < edge.upper);
    const bucket = buckets[idx === -1 ? buckets.length - 1 : idx];
    bucket.count += 1;
  }

  return buckets;
}

export function buildGroupStats(
  entities: Entity[],
  config: PluginConfig
): GroupStat[] {
  if (!config.groupByProperty) return [];

  const groups = new Map<string, number[]>();
  for (const entity of entities) {
    const raw = entity.properties?.[config.leadTimeProperty];
    const value = typeof raw === "number" ? raw : Number(raw);
    if (!Number.isFinite(value) || value < 0) continue;

    const groupRaw = entity.properties?.[config.groupByProperty];
    const group =
      groupRaw == null || groupRaw === ""
        ? "(none)"
        : String(groupRaw);

    const list = groups.get(group) ?? [];
    list.push(toSeconds(value, config.sourceUnit));
    groups.set(group, list);
  }

  return Array.from(groups.entries())
    .map(([group, list]) => ({
      group,
      count: list.length,
      averageSeconds: list.reduce((a, v) => a + v, 0) / list.length,
    }))
    .sort((a, b) => b.averageSeconds - a.averageSeconds)
    .slice(0, 12);
}
