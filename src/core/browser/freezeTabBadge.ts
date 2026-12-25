import { FREEZE_MODE_MAP } from "../freeze-tab/freezeModes"
import { getFreezeTabState } from "../storage/stateStore"
import type { FreezeMode } from "../types"

const hasActionApi = () =>
  typeof chrome !== "undefined" &&
  typeof chrome.action !== "undefined" &&
  typeof chrome.action.setBadgeText === "function"

/**
 * Set the extension action badge for a specific tab based on mode
 */
export const setTabFreezeBadge = async (
  tabId: number,
  mode: FreezeMode
): Promise<void> => {
  if (!hasActionApi()) {
    return
  }

  try {
    const config = FREEZE_MODE_MAP[mode]
    await chrome.action.setBadgeText({
      tabId,
      text: config.badgeText
    })
    await chrome.action.setBadgeBackgroundColor({
      tabId,
      color: config.badgeColor
    })
  } catch (error) {
    console.error(`Failed to set freeze badge for tab ${tabId}`, error)
  }
}

/**
 * Clear the extension action badge for a specific tab
 */
export const clearTabFreezeBadge = async (tabId: number): Promise<void> => {
  if (!hasActionApi()) {
    return
  }

  try {
    await chrome.action.setBadgeText({
      tabId,
      text: ""
    })
  } catch {
    // Safely ignore if tab has already closed
  }
}

/**
 * Sync the toolbar badge for a given tab (or current active tab) based on persisted freeze state
 */
export const syncFreezeBadge = async (targetTabId?: number): Promise<void> => {
  if (!hasActionApi()) {
    return
  }

  try {
    let tabId = targetTabId
    if (tabId === undefined) {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
      if (!tabs[0]?.id) {
        return
      }
      tabId = tabs[0].id
    }

    const state = await getFreezeTabState()
    const entry = state[String(tabId)]

    if (entry) {
      await setTabFreezeBadge(tabId, entry.mode)
    } else {
      await clearTabFreezeBadge(tabId)
    }
  } catch (error) {
    console.error("Failed to sync freeze badge", error)
  }
}
