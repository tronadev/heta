export const APP_TABS = {
  BATCH_URL: "batch-url",
  EXTRACTOR: "extractor",
  BLOCK_SITE: "block-site",
  REDIRECT: "redirect",
  INSTANCE: "instance",
  PROFILES: "profiles",
  FREEZE_TAB: "freeze-tab",
  URL_EDITOR: "url-editor"
} as const

export type AppTabId = (typeof APP_TABS)[keyof typeof APP_TABS]

export type AppMode = "workspace" | "active-tab"

export const WORKSPACE_TABS: AppTabId[] = [
  APP_TABS.BATCH_URL,
  APP_TABS.EXTRACTOR,
  APP_TABS.BLOCK_SITE,
  APP_TABS.REDIRECT,
  APP_TABS.INSTANCE,
  APP_TABS.PROFILES
]

export const ACTIVE_TAB_TABS: AppTabId[] = [
  APP_TABS.FREEZE_TAB,
  APP_TABS.URL_EDITOR
]

export const TAB_LABELS: Record<AppTabId, string> = {
  [APP_TABS.BATCH_URL]: "Batch",
  [APP_TABS.EXTRACTOR]: "Extractor",
  [APP_TABS.BLOCK_SITE]: "Block",
  [APP_TABS.REDIRECT]: "Redirect",
  [APP_TABS.INSTANCE]: "Instance",
  [APP_TABS.PROFILES]: "Profiles",
  [APP_TABS.FREEZE_TAB]: "Freeze",
  [APP_TABS.URL_EDITOR]: "URL Editor"
}

export const TAB_ORDER: AppTabId[] = [
  ...WORKSPACE_TABS,
  ...ACTIVE_TAB_TABS
]

export const getModeForTab = (tabId: AppTabId): AppMode => {
  return ACTIVE_TAB_TABS.includes(tabId) ? "active-tab" : "workspace"
}

export const DEFAULT_MODE_TABS: Record<AppMode, AppTabId> = {
  workspace: APP_TABS.BATCH_URL,
  "active-tab": APP_TABS.FREEZE_TAB
}

export const MODE_LABELS: Record<AppMode, string> = {
  workspace: "Workspace",
  "active-tab": "Active Tab"
}

