import { getFreezeTabState, saveFreezeTabState } from "../storage/stateStore"
import type { FreezeEntry, FreezeMode } from "../types"
import { toIsoNow } from "../utils/date"
import { clearTabFreezeBadge, setTabFreezeBadge } from "./freezeTabBadge"

export const FREEZE_RULE_ID_OFFSET = 30000
export const FREEZE_RULE_ID_LIMIT = 40000

/**
 * Allocate a DNR rule ID for a given tab in the freeze partition (30000-39999).
 * Each tab gets exactly one rule slot.
 */
export const getFreezeRuleId = (tabId: number): number => {
  return FREEZE_RULE_ID_OFFSET + (Math.abs(tabId) % 10000)
}

const hasSessionDnrApi = () =>
  typeof chrome !== "undefined" &&
  typeof chrome.declarativeNetRequest !== "undefined" &&
  typeof chrome.declarativeNetRequest.updateSessionRules === "function"

/**
 * Apply session-scoped DNR rule for a specific tab ID.
 * Instead of hard BLOCKing (which causes ERR_BLOCKED_BY_CLIENT black screens),
 * it allows navigations within the current domain while instantly REDIRECTING
 * any external/cross-domain redirects back to the locked URL.
 */
export const applyTabFreezeRule = async (
  tabId: number,
  ruleId: number,
  lockedUrl: string
): Promise<boolean> => {
  if (!hasSessionDnrApi()) {
    return false
  }

  try {
    let hostname = ""
    try {
      hostname = new URL(lockedUrl).hostname
    } catch {
      // ignore
    }

    const rule: chrome.declarativeNetRequest.Rule = {
      id: ruleId,
      priority: 3,
      action: {
        type: chrome.declarativeNetRequest.RuleActionType.REDIRECT,
        redirect: {
          url: lockedUrl
        }
      },
      condition: {
        regexFilter: ".*",
        resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME],
        tabIds: [tabId],
        ...(hostname ? { excludedRequestDomains: [hostname] } : {})
      }
    }

    await chrome.declarativeNetRequest.updateSessionRules({
      removeRuleIds: [ruleId],
      addRules: [rule]
    })

    return true
  } catch (error) {
    console.error(`Failed to apply freeze DNR session rule for tab ${tabId}`, error)
    return false
  }
}

/**
 * Remove session-scoped DNR freeze rule for a specific rule ID
 */
export const removeTabFreezeRule = async (ruleId: number): Promise<boolean> => {
  if (!hasSessionDnrApi()) {
    return false
  }

  try {
    await chrome.declarativeNetRequest.updateSessionRules({
      removeRuleIds: [ruleId]
    })
    return true
  } catch (error) {
    console.error(`Failed to remove freeze DNR session rule ${ruleId}`, error)
    return false
  }
}

/**
 * Remove all session rules belonging to the freeze-tab partition (30000-39999)
 */
export const removeAllFreezeRules = async (): Promise<boolean> => {
  if (!hasSessionDnrApi()) {
    return false
  }

  try {
    const existingRules =
      await chrome.declarativeNetRequest.getSessionRules()
    const freezeIds = existingRules
      .filter(
        (rule) =>
          rule.id >= FREEZE_RULE_ID_OFFSET && rule.id < FREEZE_RULE_ID_LIMIT
      )
      .map((rule) => rule.id)

    if (freezeIds.length > 0) {
      await chrome.declarativeNetRequest.updateSessionRules({
        removeRuleIds: freezeIds
      })
    }

    return true
  } catch (error) {
    console.error("Failed to clean up freeze DNR session rules", error)
    return false
  }
}

/**
 * Open a new browser tab with Freeze or Anti-Redirect mode immediately applied
 */
export const openProtectedTab = async (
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
        const tabId = tab.id
        const ruleId = getFreezeRuleId(tabId)
        await applyTabFreezeRule(tabId, ruleId, targetUrl)

        const state = await getFreezeTabState()
        const entry: FreezeEntry = {
          tabId,
          lockedUrl: targetUrl,
          title: tab.title || targetUrl,
          mode,
          ruleId,
          createdAt: toIsoNow()
        }

        state[String(tabId)] = entry
        await saveFreezeTabState(state)
        await setTabFreezeBadge(tabId, mode)

        return entry
      }
    }
  } catch (error) {
    console.error("Failed to open protected tab", error)
  }

  return null
}

/**
 * Apply Freeze or Anti-Redirect mode directly to an existing active browser tab
 */
export const protectCurrentTab = async (
  tabId: number,
  rawUrl: string,
  title: string,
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
    const ruleId = getFreezeRuleId(tabId)
    await applyTabFreezeRule(tabId, ruleId, targetUrl)

    const state = await getFreezeTabState()
    const entry: FreezeEntry = {
      tabId,
      lockedUrl: targetUrl,
      title: title || targetUrl,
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
            lockedUrl: targetUrl
          })
          .catch(() => {})
      }
    } catch {
      // ignore
    }

    return entry
  } catch (error) {
    console.error("Failed to protect current tab", error)
    return null
  }
}

/**
 * Remove protection (Freeze or Anti-Redirect) from a specific tab ID
 */
export const unprotectTab = async (tabId: number): Promise<boolean> => {
  try {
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

    return true
  } catch (error) {
    console.error(`Failed to unprotect tab ${tabId}`, error)
    return false
  }
}


