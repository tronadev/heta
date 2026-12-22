import { APP_TABS } from "../constants/tabs"
import type {
  AppTabId,
  ContextMenuSettings,
  FreezeTabState,
  InstanceOpenMode,
  InstanceRecord,
  PersistedCurrentState,
  ProfileRecord,
  ThemePreference
} from "../types"
import {
  DEFAULT_INSTANCE_OPEN_MODE,
  isValidInstanceOpenMode
} from "../constants/instance"
import {
  createDefaultCurrentState,
  DEFAULT_CONTEXT_MENU_SETTINGS,
  DEFAULT_THEME_PREFERENCE
} from "../types"
import { getFromStorage, saveToStorage } from "./extensionStorage"
import { STORAGE_KEYS } from "./keys"

export const getActivePopupTab = async (): Promise<AppTabId> => {
  const stored = await getFromStorage<AppTabId>(STORAGE_KEYS.ACTIVE_TAB)
  return stored ?? APP_TABS.BATCH_URL
}

export const saveActivePopupTab = async (tab: AppTabId): Promise<boolean> =>
  saveToStorage(STORAGE_KEYS.ACTIVE_TAB, tab)

export const getCurrentState = async (): Promise<PersistedCurrentState> => {
  const stored = await getFromStorage<PersistedCurrentState>(
    STORAGE_KEYS.CURRENT_STATE
  )

  if (!stored) {
    return createDefaultCurrentState()
  }

  return {
    ...createDefaultCurrentState(),
    ...stored,
    batchUrl: {
      ...createDefaultCurrentState().batchUrl,
      ...(stored.batchUrl ?? {})
    }
  }
}

export const saveCurrentState = async (
  state: PersistedCurrentState
): Promise<boolean> => saveToStorage(STORAGE_KEYS.CURRENT_STATE, state)

export const getProfiles = async (): Promise<ProfileRecord[]> => {
  const profiles = await getFromStorage<ProfileRecord[]>(STORAGE_KEYS.PROFILES)
  return Array.isArray(profiles) ? profiles : []
}

export const saveProfiles = async (
  profiles: ProfileRecord[]
): Promise<boolean> => saveToStorage(STORAGE_KEYS.PROFILES, profiles)

export const getActiveProfileId = async (): Promise<string | null> =>
  getFromStorage<string>(STORAGE_KEYS.ACTIVE_PROFILE)

export const saveActiveProfileId = async (
  id: string | null
): Promise<boolean> => saveToStorage(STORAGE_KEYS.ACTIVE_PROFILE, id)

export const getInstances = async (): Promise<InstanceRecord[]> => {
  const instances = await getFromStorage<InstanceRecord[]>(
    STORAGE_KEYS.INSTANCES
  )
  return Array.isArray(instances) ? instances : []
}

export const saveInstances = async (
  instances: InstanceRecord[]
): Promise<boolean> => saveToStorage(STORAGE_KEYS.INSTANCES, instances)

export const getInstanceOpenMode = async (): Promise<InstanceOpenMode> => {
  const stored = await getFromStorage<unknown>(STORAGE_KEYS.INSTANCE_OPEN_MODE)
  if (isValidInstanceOpenMode(stored)) {
    return stored
  }

  // Migrate legacy boolean INSTANCE_APPEND_MODE if present
  const legacyAppend = await getFromStorage<boolean>(
    STORAGE_KEYS.INSTANCE_APPEND_MODE
  )
  if (legacyAppend !== null) {
    const migrated: InstanceOpenMode = legacyAppend ? "append" : "replace"
    await saveToStorage(STORAGE_KEYS.INSTANCE_OPEN_MODE, migrated)
    return migrated
  }

  return DEFAULT_INSTANCE_OPEN_MODE
}

export const saveInstanceOpenMode = async (
  mode: InstanceOpenMode
): Promise<boolean> => saveToStorage(STORAGE_KEYS.INSTANCE_OPEN_MODE, mode)

export const getInstancesInitialized = async (): Promise<boolean> => {
  const value = await getFromStorage<boolean>(
    STORAGE_KEYS.INSTANCES_INITIALIZED
  )
  return value === true
}

export const saveInstancesInitialized = async (
  value: boolean
): Promise<boolean> => saveToStorage(STORAGE_KEYS.INSTANCES_INITIALIZED, value)

export const getInstanceAppendMode = async (): Promise<boolean> => {
  const value = await getFromStorage<boolean>(STORAGE_KEYS.INSTANCE_APPEND_MODE)
  return value === true
}

export const saveInstanceAppendMode = async (
  value: boolean
): Promise<boolean> => saveToStorage(STORAGE_KEYS.INSTANCE_APPEND_MODE, value)

export const getUrlEditorPinned = async (): Promise<boolean> => {
  const value = await getFromStorage<boolean>(STORAGE_KEYS.URL_EDITOR_PINNED)
  return value !== false // default to true
}

export const saveUrlEditorPinned = async (value: boolean): Promise<boolean> =>
  saveToStorage(STORAGE_KEYS.URL_EDITOR_PINNED, value)

export const getLinkedContextMenuInstanceId = async (): Promise<
  string | null
> => getFromStorage<string>(STORAGE_KEYS.LINKED_CONTEXT_MENU_INSTANCE)

export const saveLinkedContextMenuInstanceId = async (
  id: string | null
): Promise<boolean> =>
  saveToStorage(STORAGE_KEYS.LINKED_CONTEXT_MENU_INSTANCE, id)

export const getFreezeTabState = async (): Promise<FreezeTabState> => {
  const stored = await getFromStorage<FreezeTabState>(
    STORAGE_KEYS.FREEZE_TAB_STATE
  )
  return stored && typeof stored === "object" ? stored : {}
}

export const saveFreezeTabState = async (
  state: FreezeTabState
): Promise<boolean> => saveToStorage(STORAGE_KEYS.FREEZE_TAB_STATE, state)

export const getPendingProtectedUrl = async (): Promise<string | null> =>
  getFromStorage<string>(STORAGE_KEYS.PENDING_PROTECTED_URL)

export const savePendingProtectedUrl = async (
  url: string | null
): Promise<boolean> => saveToStorage(STORAGE_KEYS.PENDING_PROTECTED_URL, url)

export const clearPendingProtectedUrl = async (): Promise<boolean> =>
  saveToStorage(STORAGE_KEYS.PENDING_PROTECTED_URL, null)

export const getContextMenuUrlInfoEnabled = async (): Promise<boolean> => {
  const stored = await getFromStorage<boolean>(
    STORAGE_KEYS.SHOW_CONTEXT_MENU_URL_INFO
  )
  return stored === true
}

export const saveContextMenuUrlInfoEnabled = async (
  enabled: boolean
): Promise<boolean> =>
  saveToStorage(STORAGE_KEYS.SHOW_CONTEXT_MENU_URL_INFO, enabled)

export const getContextMenuSettings = async (): Promise<ContextMenuSettings> => {
  const stored = await getFromStorage<Partial<ContextMenuSettings>>(
    STORAGE_KEYS.CONTEXT_MENU_SETTINGS
  )
  return {
    ...DEFAULT_CONTEXT_MENU_SETTINGS,
    ...(stored || {})
  }
}

export const saveContextMenuSettings = async (
  settings: ContextMenuSettings
): Promise<boolean> =>
  saveToStorage(STORAGE_KEYS.CONTEXT_MENU_SETTINGS, settings)

export const getBatchOpenMode = async <T extends string = string>(
  defaultMode: T = "normal" as T
): Promise<T> => {
  const stored = await getFromStorage<T>(STORAGE_KEYS.BATCH_OPEN_MODE)
  return stored || defaultMode
}

export const saveBatchOpenMode = async <T extends string = string>(
  mode: T
): Promise<boolean> => saveToStorage(STORAGE_KEYS.BATCH_OPEN_MODE, mode)

const isValidThemePreference = (value: unknown): value is ThemePreference =>
  value === "system" || value === "light" || value === "dark"

export const getThemePreference = async (): Promise<ThemePreference> => {
  const stored = await getFromStorage<ThemePreference>(
    STORAGE_KEYS.THEME_PREFERENCE
  )
  return isValidThemePreference(stored) ? stored : DEFAULT_THEME_PREFERENCE
}

export const saveThemePreference = async (
  theme: ThemePreference
): Promise<boolean> => saveToStorage(STORAGE_KEYS.THEME_PREFERENCE, theme)

export const getRedirectBadgeEnabled = async (): Promise<boolean> => {
  const stored = await getFromStorage<boolean>(
    STORAGE_KEYS.REDIRECT_BADGE_ENABLED
  )
  return stored === true
}

export const saveRedirectBadgeEnabled = async (
  enabled: boolean
): Promise<boolean> =>
  saveToStorage(STORAGE_KEYS.REDIRECT_BADGE_ENABLED, enabled)

export const getLocalePreference = async (): Promise<string | null> =>
  getFromStorage<string>(STORAGE_KEYS.LOCALE_PREFERENCE)

export const saveLocalePreference = async (
  preference: string
): Promise<boolean> =>
  saveToStorage(STORAGE_KEYS.LOCALE_PREFERENCE, preference)

