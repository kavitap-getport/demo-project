import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { HistogramBucket } from "../utils/stats";
import { chartColors } from "../utils/chartTheme";

type Props = {
  buckets: HistogramBucket[];
};

/** Histogram of lead-time samples across fixed duration buckets. */
export function DistributionChart({ buckets }: Props) {
  const colors = useMemo(() => chartColors(), []);
  const total = buckets.reduce((acc, b) => acc + b.count, 0);

  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart
          data={buckets}
          margin={{ top: 8, right: 12, bottom: 4, left: -12 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: colors.axis, fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: colors.grid }}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: colors.axis, fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            cursor={{ fill: colors.grid }}
            contentStyle={{
              background: colors.tooltipBg,
              border: `1px solid ${colors.tooltipBorder}`,
              borderRadius: 8,
              color: colors.tooltipText,
              fontSize: 12,
            }}
            formatter={(value: number) => {
              const pct = total ? Math.round((value / total) * 100) : 0;
              return [`${value} (${pct}%)`, "PRs"];
            }}
          />
          <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
            {buckets.map((bucket) => (
              <Cell key={bucket.label} fill={colors.bar} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
