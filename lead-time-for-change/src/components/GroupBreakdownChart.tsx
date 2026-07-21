import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DisplayUnit } from "../types";
import type { GroupStat } from "../utils/stats";
import { chartColors } from "../utils/chartTheme";
import { formatDuration } from "../utils/duration";

type Props = {
  groups: GroupStat[];
  displayUnit: DisplayUnit;
  targetHours: number | null;
  groupByProperty: string;
};

/** Horizontal bars: average lead time per group value, with optional SLO line. */
export function GroupBreakdownChart({
  groups,
  displayUnit,
  targetHours,
  groupByProperty,
}: Props) {
  const colors = useMemo(() => chartColors(), []);
  const targetSeconds = targetHours != null ? targetHours * 3600 : null;

  const data = groups.map((g) => ({
    ...g,
    // Chart in seconds; axis/tooltip format back to a readable unit.
    valueSeconds: g.averageSeconds,
  }));

  const height = Math.max(160, data.length * 34 + 40);

  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 8, right: 16, bottom: 4, left: 8 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: colors.axis, fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: colors.grid }}
            tickFormatter={(v: number) => formatDuration(v, displayUnit)}
          />
          <YAxis
            type="category"
            dataKey="group"
            width={110}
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
            formatter={(value: number, _name, item) => {
              const count = (item?.payload as GroupStat)?.count ?? 0;
              return [
                `${formatDuration(value, displayUnit)} · ${count} PRs`,
                "Avg lead time",
              ];
            }}
            labelFormatter={(label) => `${groupByProperty}: ${label}`}
          />
          {targetSeconds != null ? (
            <ReferenceLine
              x={targetSeconds}
              stroke={colors.target}
              strokeDasharray="4 3"
              label={{
                value: "SLO",
                position: "top",
                fill: colors.target,
                fontSize: 10,
              }}
            />
          ) : null}
          <Bar dataKey="valueSeconds" radius={[0, 4, 4, 0]} maxBarSize={26}>
            {data.map((row) => {
              const overTarget =
                targetSeconds != null && row.valueSeconds > targetSeconds;
              return (
                <Cell
                  key={row.group}
                  fill={overTarget ? colors.target : colors.bar}
                />
              );
            })}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
