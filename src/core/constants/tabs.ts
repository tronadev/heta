export const APP_TABS = {
  BATCH_URL: "batch-url",
  EXTRACTOR: "extractor",
  BLOCK_SITE: "block-site",
  REDIRECT: "redirect",
  FREEZE_TAB: "freeze-tab",
  INSTANCE: "instance",
  PROFILES: "profiles",
  URL_EDITOR: "url-editor"
} as const

export type AppTabId = (typeof APP_TABS)[keyof typeof APP_TABS]

export const TAB_LABELS: Record<AppTabId, string> = {
  [APP_TABS.BATCH_URL]: "Batch",
  [APP_TABS.EXTRACTOR]: "Extractor",
  [APP_TABS.BLOCK_SITE]: "Block",
  [APP_TABS.REDIRECT]: "Redirect",
  [APP_TABS.FREEZE_TAB]: "Freeze",
  [APP_TABS.INSTANCE]: "Instance",
  [APP_TABS.PROFILES]: "Profiles",
  [APP_TABS.URL_EDITOR]: "URL Editor"
}

export const TAB_ORDER: AppTabId[] = [
  APP_TABS.BATCH_URL,
  APP_TABS.EXTRACTOR,
  APP_TABS.BLOCK_SITE,
  APP_TABS.REDIRECT,
  APP_TABS.FREEZE_TAB,
  APP_TABS.INSTANCE,
  APP_TABS.PROFILES,
  APP_TABS.URL_EDITOR
]
