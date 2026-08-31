import { getFreezeTabState } from "../storage/stateStore"
import type { FreezeMode } from "../types"

const hasActionApi = () =>
  typeof chrome !== "undefined" &&
  typeof chrome.action !== "undefined" &&
  typeof chrome.action.setBadgeText === "function"

const BADGE_CONFIG: Record<FreezeMode, { text: string; color: string }> = {
  freeze: {
    text: "F",
    color: "#f97316" // Orange
  },
  "anti-redirect": {
    text: "A",
    color: "#8b5cf6" // Violet
  }
}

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
    const config = BADGE_CONFIG[mode]
    await chrome.action.setBadgeText({
      tabId,
      text: config.text
    })
    await chrome.action.setBadgeBackgroundColor({
      tabId,
      color: config.color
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
  } catch (error) {
    console.error(`Failed to clear freeze badge for tab ${tabId}`, error)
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
