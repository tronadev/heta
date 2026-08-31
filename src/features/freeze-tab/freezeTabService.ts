import {
  applyTabFreezeRule,
  clearTabFreezeBadge,
  getFreezeRuleId,
  getFreezeTabState,
  removeTabFreezeRule,
  saveFreezeTabState,
  setTabFreezeBadge,
  toIsoNow,
  type FreezeEntry,
  type FreezeMode
} from "../../core"

/**
 * Get all currently active freeze entries as an array
 */
export const getFreezeEntries = async (): Promise<FreezeEntry[]> => {
  const state = await getFreezeTabState()
  return Object.values(state).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

/**
 * Get freeze entry for a specific tab ID
 */
export const getTabFreezeEntry = async (
  tabId: number
): Promise<FreezeEntry | null> => {
  const state = await getFreezeTabState()
  return state[String(tabId)] ?? null
}

/**
 * Enable Freeze or Anti-Redirect mode for a given tab.
 * Both modes apply a DNR main_frame block rule on the tab.
 * Anti-Redirect mode additionally watches navigation events in background.ts
 * to temporarily lift the rule when a trusted user gesture is detected.
 */
export const enableTabFreeze = async (
  tabId: number,
  url: string,
  title: string,
  mode: FreezeMode
): Promise<FreezeEntry> => {
  const state = await getFreezeTabState()
  const ruleId = getFreezeRuleId(tabId)

  // Both modes use a DNR rule on main_frame for this tab to guard against external redirects.
  await applyTabFreezeRule(tabId, ruleId, url)

  const entry: FreezeEntry = {
    tabId,
    lockedUrl: url,
    title: title || url,
    mode,
    ruleId,
    createdAt: toIsoNow()
  }

  state[String(tabId)] = entry
  await saveFreezeTabState(state)
  await setTabFreezeBadge(tabId, mode)

  try {
    if (typeof chrome !== "undefined" && chrome.tabs?.sendMessage) {
      chrome.tabs
        .sendMessage(tabId, {
          type: "HETA_SET_FREEZE_STATE",
          mode,
          lockedUrl: url
        })
        .catch(() => {})
    }
  } catch {
    // ignore
  }

  return entry
}

/**
 * Disable Freeze / Anti-Redirect mode for a given tab
 */
export const disableTabFreeze = async (tabId: number): Promise<void> => {
  const state = await getFreezeTabState()
  const key = String(tabId)
  const entry = state[key]

  if (entry) {
    await removeTabFreezeRule(entry.ruleId)
    delete state[key]
    await saveFreezeTabState(state)
  }

  await clearTabFreezeBadge(tabId)

  try {
    if (typeof chrome !== "undefined" && chrome.tabs?.sendMessage) {
      chrome.tabs
        .sendMessage(tabId, {
          type: "HETA_SET_FREEZE_STATE",
          mode: null,
          lockedUrl: ""
        })
        .catch(() => {})
    }
  } catch {
    // ignore
  }
}

/**
 * Toggle Freeze or Anti-Redirect mode for a given tab.
 * If already active on the same mode, it turns off.
 * If active on a different mode, it switches to the target mode.
 * If inactive, it enables the target mode.
 */
export const toggleTabFreeze = async (
  tabId: number,
  url: string,
  title: string,
  targetMode: FreezeMode
): Promise<{ active: boolean; entry: FreezeEntry | null }> => {
  const current = await getTabFreezeEntry(tabId)

  if (current && current.mode === targetMode) {
    await disableTabFreeze(tabId)
    return { active: false, entry: null }
  }

  const newEntry = await enableTabFreeze(tabId, url, title, targetMode)
  return { active: true, entry: newEntry }
}

/**
 * Clean up tab freeze entry when a tab is closed in the browser
 */
export const cleanupTabFreeze = async (tabId: number): Promise<void> => {
  await disableTabFreeze(tabId)
}

/**
 * Open a new browser tab with Freeze or Anti-Redirect mode immediately applied
 */
export const openNewProtectedTab = async (
  rawUrl: string,
  mode: FreezeMode
): Promise<FreezeEntry | null> => {
  let targetUrl = rawUrl.trim()
  if (!targetUrl) {
    return null
  }

  if (!/^https?:\/\//i.test(targetUrl)) {
    targetUrl = `https://${targetUrl}`
  }

  try {
    if (typeof chrome !== "undefined" && chrome.tabs?.create) {
      const tab = await chrome.tabs.create({ url: targetUrl, active: true })
      if (tab?.id) {
        return await enableTabFreeze(tab.id, targetUrl, targetUrl, mode)
      }
    }
  } catch (error) {
    console.error("Failed to open new protected tab", error)
  }

  return null
}

