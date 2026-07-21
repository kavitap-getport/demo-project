import { mergePageFilters, type PageQuery } from "@port-labs/plugins-sdk";
import type { BlueprintParam, Entity, Page } from "../types";
import { DEV_MOCK } from "../hooks/usePostMessageData";
import { MOCK_ENTITIES } from "../dev/mockData";

type SearchArgs = {
  blueprint: BlueprintParam;
  leadTimeProperty: string;
  token: string;
  baseUrl: string;
  page?: Page;
};

/**
 * Search entities of the source blueprint that carry a numeric lead-time value.
 * Dashboard page filters are merged into the query so the widget respects the
 * dashboard's blueprint/property filters.
 */
export async function searchLeadTimeEntities({
  blueprint,
  leadTimeProperty,
  token,
  baseUrl,
  page,
}: SearchArgs): Promise<Entity[]> {
  if (DEV_MOCK) {
    await new Promise((r) => setTimeout(r, 200));
    return MOCK_ENTITIES;
  }

  let query: { combinator: string; rules: unknown[] } = {
    combinator: "and",
    rules: [
      { property: leadTimeProperty, operator: "isNotEmpty" },
    ],
  };

  if (page?.pageFilters) {
    query = mergePageFilters(
      query as unknown as PageQuery,
      page.pageFilters as PageQuery[],
      blueprint
    ) as unknown as typeof query;
  }

  const res = await fetch(
    `${baseUrl}/v1/blueprints/${encodeURIComponent(
      blueprint.identifier
    )}/entities/search`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ query }),
    }
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Port API ${res.status}:\n${body}`);
  }

  const data = (await res.json()) as { entities?: Entity[] };
  return data.entities ?? [];
}
