import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Page, PluginConfig } from "../types";
import { searchLeadTimeEntities } from "../api/leadTime";
import {
  buildGroupStats,
  buildHistogram,
  computeStats,
  extractSamples,
  type GroupStat,
  type HistogramBucket,
  type LeadTimeStats,
} from "../utils/stats";

export type LeadTimeData = {
  stats: LeadTimeStats;
  histogram: HistogramBucket[];
  groups: GroupStat[];
};

export function useLeadTimeData(
  config: PluginConfig | null,
  portToken: string | null,
  portApiBaseUrl: string | null,
  page?: Page
) {
  const query = useQuery({
    queryKey: [
      "lead-time",
      config?.sourceBlueprint.identifier,
      config?.leadTimeProperty,
      portToken,
      page?.pageFilters,
    ],
    queryFn: async () => {
      if (!config || !portToken || !portApiBaseUrl) return [];
      return searchLeadTimeEntities({
        blueprint: config.sourceBlueprint,
        leadTimeProperty: config.leadTimeProperty,
        token: portToken,
        baseUrl: portApiBaseUrl,
        page,
      });
    },
    enabled: !!config && !!portToken && !!portApiBaseUrl,
    staleTime: 5 * 60 * 1000,
  });

  const data = useMemo<LeadTimeData | null>(() => {
    if (!config || !query.data) return null;
    const samples = extractSamples(query.data, config);
    return {
      stats: computeStats(samples, config.targetHours),
      histogram: buildHistogram(samples),
      groups: buildGroupStats(query.data, config),
    };
  }, [config, query.data]);

  return { query, data };
}
