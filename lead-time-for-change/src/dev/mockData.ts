import type { Entity } from "../types";

// Small fixture mirroring githubPullRequest entities. Lead time is stored in
// hours (matching the default `leadTimeProperty` and `sourceUnit`).
export const MOCK_ENTITIES: Entity[] = [
  { identifier: "pr-1", title: "Fix login race", blueprint: "githubPullRequest", properties: { leadTimeHours: 0.4, status: "merged" } },
  { identifier: "pr-2", title: "Add cache layer", blueprint: "githubPullRequest", properties: { leadTimeHours: 2.1, status: "merged" } },
  { identifier: "pr-3", title: "Refactor billing", blueprint: "githubPullRequest", properties: { leadTimeHours: 18.5, status: "merged" } },
  { identifier: "pr-4", title: "Bump deps", blueprint: "githubPullRequest", properties: { leadTimeHours: 0.05, status: "merged" } },
  { identifier: "pr-5", title: "New onboarding", blueprint: "githubPullRequest", properties: { leadTimeHours: 52, status: "merged" } },
  { identifier: "pr-6", title: "Fix flaky test", blueprint: "githubPullRequest", properties: { leadTimeHours: 6.3, status: "merged" } },
  { identifier: "pr-7", title: "Docs update", blueprint: "githubPullRequest", properties: { leadTimeHours: 0.75, status: "closed" } },
  { identifier: "pr-8", title: "Perf tuning", blueprint: "githubPullRequest", properties: { leadTimeHours: 3.2, status: "merged" } },
  { identifier: "pr-9", title: "Add metrics", blueprint: "githubPullRequest", properties: { leadTimeHours: 27, status: "merged" } },
  { identifier: "pr-10", title: "Security patch", blueprint: "githubPullRequest", properties: { leadTimeHours: 1.1, status: "merged" } },
  { identifier: "pr-11", title: "UI polish", blueprint: "githubPullRequest", properties: { leadTimeHours: 9.4, status: "open" } },
  { identifier: "pr-12", title: "Migrate schema", blueprint: "githubPullRequest", properties: { leadTimeHours: 170, status: "merged" } },
];
