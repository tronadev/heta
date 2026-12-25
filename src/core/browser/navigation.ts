import {
  DEFAULT_MODE_TABS,
  getModeForTab,
  type AppMode,
  type AppTabId
} from "../constants/tabs"
import { getFromStorage, saveToStorage } from "../storage/extensionStorage"
import { STORAGE_KEYS } from "../storage/keys"
import { saveActivePopupTab, savePendingProtectedUrl } from "../storage/stateStore"

export interface NavigationTarget {
  tabId?: AppTabId
  mode?: AppMode
  pendingUrl?: string
}

/**
 * Retrieve current persisted active mode
 */
export const getActiveMode = async (): Promise<AppMode> => {
  const stored = await getFromStorage<AppMode>(STORAGE_KEYS.ACTIVE_MODE)
  if (stored === "workspace" || stored === "active-tab") {
    return stored
  }
  const activeTab = await getFromStorage<AppTabId>(STORAGE_KEYS.ACTIVE_TAB)
  return activeTab ? getModeForTab(activeTab) : "workspace"
}

/**
 * Persist active mode
 */
export const saveActiveMode = async (mode: AppMode): Promise<boolean> => {
  return saveToStorage(STORAGE_KEYS.ACTIVE_MODE, mode)
}

/**
 * Centralized navigation orchestrator for tabs and modes
 */
export const navigateTo = async (target: NavigationTarget): Promise<{
  mode: AppMode
  tabId: AppTabId
}> => {
  let targetMode: AppMode
  let targetTabId: AppTabId

  if (target.tabId) {
    targetTabId = target.tabId
    targetMode = target.mode || getModeForTab(target.tabId)
  } else if (target.mode) {
    targetMode = target.mode
    targetTabId = DEFAULT_MODE_TABS[target.mode]
  } else {
    targetMode = "workspace"
    targetTabId = DEFAULT_MODE_TABS.workspace
  }

  await Promise.all([
    saveActiveMode(targetMode),
    saveActivePopupTab(targetTabId),
    target.pendingUrl ? savePendingProtectedUrl(target.pendingUrl) : Promise.resolve(true)
  ])

  return { mode: targetMode, tabId: targetTabId }
}

/**
 * Centralized popup opener with synchronized tab & mode navigation
 */
export const openPopupWithNavigation = async (
  target: NavigationTarget = {}
): Promise<void> => {
  await navigateTo(target)

  try {
    if (typeof chrome !== "undefined" && chrome.action?.openPopup) {
      await chrome.action.openPopup()
    }
  } catch {
    try {
      if (typeof chrome !== "undefined" && chrome.tabs?.create) {
        await chrome.tabs.create({
          url: chrome.runtime.getURL("popup.html")
        })
      }
    } catch {
      // ignore
    }
  }
}

/**
 * Open the standalone Profile Import page in a new tab so OS file pickers
 * do not lose focus and close the extension popup.
 */
export const openImportProfilesPage = async (): Promise<void> => {
  try {
    const runtimeApi =
      typeof chrome !== "undefined" ? chrome.runtime : undefined
    const tabsApi = typeof chrome !== "undefined" ? chrome.tabs : undefined
    if (runtimeApi?.getURL && tabsApi?.create) {
      await tabsApi.create({
        url: runtimeApi.getURL("import-profiles.html")
      })
    }
  } catch {
    // ignore
  }
}
