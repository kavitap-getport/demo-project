import { useState, type ReactNode } from "react";
import "./App.css";
import type { DisplayUnit } from "./types";
import { usePostMessageData } from "./hooks/usePostMessageData";
import { useLeadTimeData } from "./hooks/useLeadTimeData";
import { configFromParams } from "./utils/config";
import { formatDuration, formatDurationLong } from "./utils/duration";
import { classifyDora } from "./utils/dora";
import { LoadingState } from "./components/LoadingState";
import { EmptyState } from "./components/EmptyState";
import { ErrorBanner } from "./components/ErrorBanner";
import { UnitToggle } from "./components/UnitToggle";
import { StatCard } from "./components/StatCard";
import { TierBadge } from "./components/TierBadge";
import { DistributionChart } from "./components/DistributionChart";
import { GroupBreakdownChart } from "./components/GroupBreakdownChart";

function ShellMessage({ children }: { children: ReactNode }) {
  return (
    <div className="shell shell--message">
      <p className="muted">{children}</p>
    </div>
  );
}

export function App() {
  // All hooks first — Port delivers token/params on a later render.
  const { params, page, portToken, portApiBaseUrl } = usePostMessageData();
  const config = configFromParams(params);
  const [displayUnit, setDisplayUnit] = useState<DisplayUnit>("auto");
  const { query, data } = useLeadTimeData(
    config,
    portToken,
    portApiBaseUrl,
    page
  );

  if (!portApiBaseUrl || !portToken) {
    return (
      <ShellMessage>
        Waiting for Port context… If this stays blank, check the browser console
        for errors.
      </ShellMessage>
    );
  }

  if (!config) {
    return (
      <ShellMessage>
        Select a <strong>Source blueprint</strong> in the widget settings to
        show lead time for change (see the plugin README).
      </ShellMessage>
    );
  }

  const blueprintTitle =
    config.sourceBlueprint.title || config.sourceBlueprint.identifier;
  const showLoading = query.isPending || query.isLoading;

  return (
    <div className="shell">
      <header className="toolbar">
        <div className="toolbar__meta">
          <span className="toolbar__source">{blueprintTitle}</span>
          <span className="muted toolbar__prop">
            {config.leadTimeProperty} · stored in {config.sourceUnit}
          </span>
        </div>
        <UnitToggle value={displayUnit} onChange={setDisplayUnit} />
      </header>

      <main className="main">
        {showLoading ? (
          <LoadingState />
        ) : query.isError ? (
          <ErrorBanner
            message={
              query.error instanceof Error
                ? query.error.message
                : "Unknown error"
            }
            onRetry={() => query.refetch()}
          />
        ) : !data || data.stats.count === 0 ? (
          <EmptyState
            blueprintTitle={blueprintTitle}
            leadTimeProperty={config.leadTimeProperty}
          />
        ) : (
          <>
            <section className="stat-grid">
              <StatCard
                label="Average lead time"
                value={formatDuration(data.stats.averageSeconds, displayUnit)}
                hint={formatDurationLong(data.stats.averageSeconds)}
                emphasis
              >
                <TierBadge tier={classifyDora(data.stats.averageSeconds)} />
              </StatCard>
              <StatCard
                label="Median (p50)"
                value={formatDuration(data.stats.medianSeconds, displayUnit)}
                hint={formatDurationLong(data.stats.medianSeconds)}
              />
              <StatCard
                label="p90"
                value={formatDuration(data.stats.p90Seconds, displayUnit)}
                hint={formatDurationLong(data.stats.p90Seconds)}
              />
              <StatCard label="Changes" value={String(data.stats.count)} />
              <StatCard
                label="Fastest"
                value={formatDuration(data.stats.minSeconds, displayUnit)}
                hint={formatDurationLong(data.stats.minSeconds)}
              />
              <StatCard
                label="Slowest"
                value={formatDuration(data.stats.maxSeconds, displayUnit)}
                hint={formatDurationLong(data.stats.maxSeconds)}
              />
              {data.stats.withinTargetRatio != null ? (
                <StatCard
                  label={`Within SLO (${config.targetHours}h)`}
                  value={`${Math.round(data.stats.withinTargetRatio * 100)}%`}
                  hint="Share of changes at or under the SLO target"
                />
              ) : null}
            </section>

            <section className="panel">
              <h2 className="panel__title">Distribution</h2>
              <DistributionChart buckets={data.histogram} />
            </section>

            {config.groupByProperty && data.groups.length > 0 ? (
              <section className="panel">
                <h2 className="panel__title">
                  Average by {config.groupByProperty}
                </h2>
                <GroupBreakdownChart
                  groups={data.groups}
                  displayUnit={displayUnit}
                  targetHours={config.targetHours}
                  groupByProperty={config.groupByProperty}
                />
              </section>
            ) : null}
          </>
        )}
      </main>
    </div>
  );
}
