import { useEffect, useMemo, useState } from "react";
import { usePortPluginData } from "@port-labs/plugins-sdk/react";
import type { Entity, Page, Params, User } from "../types";

// ---------------------------------------------------------------------------
// Dev-mode mock — only active when the widget runs outside Port's iframe.
// This widget is dashboard-oriented, so the mock supplies params (a blueprint
// picker value) rather than a host entity.
// ---------------------------------------------------------------------------
export const DEV_MOCK =
  process.env.NODE_ENV === "development" && window.parent === window;

const MOCK_BASE_URL = "https://api.getport.io";
const MOCK_TOKEN = "dev-mock-token";
const MOCK_USER_EMAIL = "developer@example.com";

const MOCK_PARAMS: Params = {
  sourceBlueprint: {
    type: "blueprint",
    value: { identifier: "githubPullRequest", title: "Pull Request" },
  },
  leadTimeProperty: { type: "string", value: "leadTimeHours" },
  sourceUnit: { type: "string", value: "hours" },
  groupByProperty: { type: "string", value: "status" },
  targetHours: { type: "number", value: 24 },
};

// ---------------------------------------------------------------------------

export const usePostMessageData = () => {
  const sdk = usePortPluginData();

  const [mockParams] = useState<Params>(DEV_MOCK ? MOCK_PARAMS : {});
  const [mockPage] = useState<Page | undefined>();
  const [mockUser] = useState<User | undefined>(
    DEV_MOCK ? { email: MOCK_USER_EMAIL } : undefined
  );
  const [mockEntity] = useState<Entity | undefined>(undefined);
  const [mockToken] = useState<string | null>(DEV_MOCK ? MOCK_TOKEN : null);
  const [mockBaseUrl] = useState<string | null>(
    DEV_MOCK ? MOCK_BASE_URL : null
  );

  const applyThemeCss = sdk.applyThemeCss;

  // Always apply — Port injects theme on PLUGIN_DATA; skipping leaves invisible/low-contrast UI.
  useEffect(() => {
    applyThemeCss();
  }, [applyThemeCss]);

  const result = useMemo(() => {
    if (DEV_MOCK) {
      return {
        params: mockParams,
        page: mockPage,
        user: mockUser,
        entity: mockEntity,
        portToken: mockToken,
        portApiBaseUrl: mockBaseUrl,
      };
    }
    return {
      params: (sdk.params ?? {}) as Params,
      page: sdk.page as Page | undefined,
      user: sdk.user as User | undefined,
      entity: sdk.entity as Entity | undefined,
      portToken: sdk.portToken,
      portApiBaseUrl: sdk.portApiBaseUrl,
    };
  }, [sdk, mockParams, mockPage, mockUser, mockEntity, mockToken, mockBaseUrl]);

  return result;
};
