import type { mergePageFilters } from "@port-labs/plugins-sdk";

export type Page = {
  identifier?: string;
  pageFilters?: unknown;
};

export type User = {
  firstName?: string;
  lastName?: string;
  email?: string;
  picture?: string;
};

export type BlueprintParam = NonNullable<
  Parameters<typeof mergePageFilters>[2]
> & { title?: string };

export type Entity = {
  identifier: string;
  title?: string;
  icon?: string;
  team?: string;
  blueprint?: string;
  createdAt?: string;
  updatedAt?: string;
  properties?: Record<string, unknown>;
  relations?: Record<string, unknown>;
};

export type ParamValue = {
  type?: string;
  value?: unknown;
};

export type Params = Record<string, ParamValue>;

/** Time unit that the source lead-time property is stored in. */
export type SourceUnit = "seconds" | "minutes" | "hours" | "days";

/** Unit the UI renders durations in; "auto" scales to the value's magnitude. */
export type DisplayUnit =
  | "auto"
  | "seconds"
  | "minutes"
  | "hours"
  | "days"
  | "weeks"
  | "months"
  | "years";

/**
 * Derived from upload-params.json.
 * One field per parameter key defined in upload-params.json.
 */
export type PluginConfig = {
  /** Blueprint holding the lead-time metric (full object, needed for page filters). */
  sourceBlueprint: BlueprintParam;
  /** Numeric property key with the lead time. Default: "leadTimeHours". */
  leadTimeProperty: string;
  /** Unit the property is stored in. Default: "hours". */
  sourceUnit: SourceUnit;
  /** Optional property key to break the metric down by (e.g. "status"). */
  groupByProperty: string;
  /** Optional SLO target in hours; drives the target line and pass ratio. */
  targetHours: number | null;
};
