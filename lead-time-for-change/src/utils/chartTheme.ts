/** Read a CSS custom property from :root with a hex fallback (for Recharts). */
export function cssVar(name: string, fallback: string): string {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}

export function chartColors() {
  return {
    bar: cssVar("--color-ocean-blue-400", "#447cea"),
    barMuted: cssVar("--color-ocean-blue-200", "#a9c4f5"),
    grid: cssVar("--border-medium", "rgba(0,0,0,0.09)"),
    axis: cssVar("--text-medium", "#6b7280"),
    target: cssVar("--color-red-400", "#ff6f55"),
    tooltipBg: cssVar("--background-dim", "#ffffff"),
    tooltipText: cssVar("--text-high", "#111827"),
    tooltipBorder: cssVar("--border-medium", "rgba(0,0,0,0.12)"),
  };
}
