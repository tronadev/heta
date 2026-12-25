export const STORAGE_KEYS = {
  PROFILES: "profiles",
  ACTIVE_PROFILE: "activeProfile",
  CURRENT_STATE: "currentState",
  ACTIVE_TAB: "activeTab",
  ACTIVE_MODE: "activeMode",
  INSTANCE_APPEND_MODE: "instanceAppendMode",
  INSTANCE_OPEN_MODE: "instanceOpenMode",
  INSTANCES: "instances",
  INSTANCES_INITIALIZED: "instancesInitialized",
  URL_EDITOR_PINNED: "urlEditorPinned",
  LINKED_CONTEXT_MENU_INSTANCE: "linkedContextMenuInstance",
  FREEZE_TAB_STATE: "freezeTabState",
  PENDING_PROTECTED_URL: "pendingProtectedUrl",
  SHOW_CONTEXT_MENU_URL_INFO: "showContextMenuUrlInfo",
  CONTEXT_MENU_SETTINGS: "contextMenuSettings",
  BATCH_OPEN_MODE: "batchOpenMode",
  THEME_PREFERENCE: "themePreference",
  LOCALE_PREFERENCE: "localePreference",
  REDIRECT_BADGE_ENABLED: "redirectBadgeEnabled",
  STORAGE_SCHEMA_VERSION: "storageSchemaVersion"
} as const

export const LEGACY_STORAGE_KEYS = {
  BLOCKED_DOMAINS: "blockedDomains",
  REDIRECT_RULES: "redirectRules",
  INSTANCE_APPEND_MODE: STORAGE_KEYS.INSTANCE_APPEND_MODE
} as const


