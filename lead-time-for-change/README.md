# Lead Time for Change

Visualize the DORA "Lead Time for Change" metric with time units that adapt automatically from days down to hours, minutes, and seconds. Runs on dashboard pages and merges page filters into entity search.

## Preview image

<img width="900" alt="Lead Time for Change plugin" src="https://github.com/kavitap-getport/demo-project/blob/main/lead-time-for-change/assets/preview.png" />

## Features

- **Adaptive time units** — every duration renders in the largest sensible unit across the full range, from `45 sec` and `12 min` up to `5.7 yr`, `3.2 mo`, and `6 wk` for very large lead times; values scale automatically as they grow or shrink.
- **Manual unit override** — a segmented toggle (Auto / Yr / Mo / Wk / Days / Hours / Min / Sec) lets the viewer pin a single unit for the whole widget.
- **Summary stats** — average, median (p50), p90, fastest, slowest, and change count.
- **DORA performance tier** — the average is classified as Elite / High / Medium / Low with a colored badge.
- **Distribution histogram** — Recharts bar chart bucketing changes by duration.
- **Group breakdown** — optional Recharts horizontal bar chart of average lead time per value of any property (e.g. `status`, `branch`), with an SLO reference line.
- **SLO tracking** — optional target (hours) drives a "Within SLO" percentage and highlights groups that exceed it.
- Light/dark theme support via the Port SDK.

## Prerequisites

### Access

- Port account with permission to add custom plugins and read the source blueprint this plugin uses
- Node.js **≥ 20** (see `package.json` `engines`)
- [port-plugins-cli](https://www.npmjs.com/package/@port-labs/port-plugins-cli) for upload

### Blueprints & properties

No new blueprints are required. Point the plugin at an existing blueprint whose entities carry a numeric lead-time value.

| Requirement | Details |
|-------------|---------|
| Source blueprint | Any blueprint with a numeric lead-time property. Default target is `githubPullRequest`. |
| Lead time property | Numeric property holding the duration. Default `leadTimeHours`. |
| Group-by property (optional) | Any property to break the metric down by, e.g. `status` or `branch`. |

This environment already exposes lead time on `githubPullRequest.leadTimeHours` (and as `lead_time_for_change` aggregations on `service`, `_team`, and `group`), so the defaults work out of the box.

## Plugin parameters

Mirrors `upload-params.json`.

| Key | Type | Required | Default | Description |
|-----|------|----------|---------|-------------|
| `sourceBlueprint` | blueprint | yes | — | Blueprint holding the lead-time metric. Full object is preserved so dashboard page filters apply. |
| `leadTimeProperty` | string | no | `leadTimeHours` | Numeric property key to read the lead time from each entity. |
| `sourceUnit` | string | no | `hours` | Unit the property is stored in: `seconds`, `minutes`, `hours`, or `days`. Everything is normalized to seconds internally, then rendered adaptively. |
| `groupByProperty` | string | no | — | Property to break the metric down by. When set, the "Average by …" chart appears. |
| `targetHours` | number | no | — | SLO target in hours. Enables the "Within SLO" stat and the reference line on the group chart. |

## Local development

```bash
cd lead-time-for-change
npm install
npm run dev   # http://localhost:9000
```

When run outside Port's iframe, `src/hooks/usePostMessageData.ts` provides mock params (source blueprint `githubPullRequest`, `leadTimeHours` in hours, grouped by `status`, 24h SLO) and `src/dev/mockData.ts` supplies sample pull-request entities so all views render.

## Setup

### Build

```bash
npm install
npm run build   # output: dist/index.html
git add dist/index.html   # commit the upload artifact (tracked in repo)
```

This plugin uses [Recharts](https://recharts.org/); `webpack.config.js` includes the Port upload-safety tweaks (lodash `_root` shim, `globalObject: "self"`, `DefinePlugin`) so the bundle contains no `Function` constructor.

### Upload

```bash
port-plugins upload \
  --file dist/index.html \
  --identifier lead-time-for-change-port-plugin \
  --title "Lead Time for Change" \
  --params "$(cat upload-params.json)" \
  --description "DORA lead time for change with adaptive time units and analytics" \
  --upsert
```

`lead-time-for-change-port-plugin` satisfies Port's plugin identifier regex:

```javascript
const PLUGIN_IDENTIFIER_REGEX = /^(?!\.{1,2}$)[A-Za-z0-9@_.+:\\/=-]+$/;
```

See [@port-labs/port-plugins-cli](https://www.npmjs.com/package/@port-labs/port-plugins-cli) for CLI install and credential setup.

### Add in Port

1. Open a dashboard page → **Add widget** → **Custom widget**
2. Select **Lead Time for Change**
3. Configure the **Source blueprint** (and optionally lead time property, source unit, group-by property, SLO target)
4. Save

## Project structure

```
lead-time-for-change/
  src/
    components/           # StatCard, TierBadge, UnitToggle, charts, states
    hooks/
      usePostMessageData.ts
      useLeadTimeData.ts
    api/
      leadTime.ts         # Port entity search
    utils/
      config.ts           # param readers
      duration.ts         # adaptive time formatting
      stats.ts            # aggregation, histogram, group breakdown
      dora.ts             # DORA tier classification
      chartTheme.ts       # Recharts color tokens
      portalUrl.ts
    dev/
      mockData.ts
    types.ts
    App.tsx
    App.css
    index.tsx
  dist/
    index.html            # Committed upload artifact
  webpack/
    lodash-root-shim.js
  upload-params.json
  webpack.config.js
  tsconfig.json
```

## Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| Blank white iframe (no text) | React hooks called after an early `return` | All hooks run before guards; `useQuery` gated with `enabled` |
| Blank iframe, zero height | Missing `#plugin-root` flex / shell `min-height` | Layout comes from `App.css` |
| "Select a Source blueprint" | Required `sourceBlueprint` param not set | Configure the blueprint picker in widget settings |
| No lead time data | Wrong property, wrong unit, or empty property | Confirm `leadTimeProperty` and `sourceUnit`; ensure entities have the value populated |
| Port API error | Auth, wrong host, or malformed search body | Error text includes the response body; search uses nested `{ query: { combinator, rules } }` |
| Group chart missing | `groupByProperty` blank or all values empty | Set `groupByProperty` to a populated property key |
