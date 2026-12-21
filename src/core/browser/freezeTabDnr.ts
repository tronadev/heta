import {
  canUseExactUrlFilter,
  FREEZE_RULE_ID_LIMIT,
  FREEZE_RULE_ID_OFFSET,
  getFreezeRuleId,
  stripUrlHash
} from "../freeze-tab/freezeDomain"
import type { FreezeMode } from "../types"

export { FREEZE_RULE_ID_LIMIT, FREEZE_RULE_ID_OFFSET, getFreezeRuleId }

export interface ApplyTabFreezeRuleOptions {
  tabId: number
  ruleId: number
  allowRuleId?: number
  lockedUrl: string
  mode?: FreezeMode
  allowSameDomain?: boolean
}

const hasSessionDnrApi = () =>
  typeof chrome !== "undefined" &&
  typeof chrome.declarativeNetRequest !== "undefined" &&
  typeof chrome.declarativeNetRequest.updateSessionRules === "function"

// Firefox MV3 may omit RuleActionType / ResourceType enum objects and expect string literals.
const getRedirectActionType = (): chrome.declarativeNetRequest.RuleActionType =>
  (chrome.declarativeNetRequest?.RuleActionType?.REDIRECT ??
    "redirect") as chrome.declarativeNetRequest.RuleActionType

const getAllowActionType = (): chrome.declarativeNetRequest.RuleActionType =>
  (chrome.declarativeNetRequest?.RuleActionType?.ALLOW ??
    "allow") as chrome.declarativeNetRequest.RuleActionType

const getMainFrameResourceType =
  (): chrome.declarativeNetRequest.ResourceType =>
    (chrome.declarativeNetRequest?.ResourceType?.MAIN_FRAME ??
      "main_frame") as chrome.declarativeNetRequest.ResourceType

/**
 * Apply session-scoped DNR rule(s) for a specific tab ID.
 * - Uses urlFilter ("|http") instead of regexFilter (".*") to avoid RE2 regex quota usage.
 * - In strict Freeze Mode (when allowRuleId is supplied and URL is safe for exact urlFilter),
 *   pairs an exact-URL ALLOW rule (priority 4) with a catch-all REDIRECT rule (priority 3)
 *   so same-domain redirects are blocked directly at the network layer.
 * - In Anti-Redirect mode (or initial canonical load), allows same-domain navigations via
 *   excludedRequestDomains and redirects cross-domain requests back to lockedUrl.
 */
export const applyTabFreezeRule = async ({
  tabId,
  ruleId,
  allowRuleId,
  lockedUrl,
  mode = "freeze",
  allowSameDomain = false
}: ApplyTabFreezeRuleOptions): Promise<boolean> => {
  if (!hasSessionDnrApi()) {
    return false
  }

  try {
    let hostname = ""
    try {
      hostname = new URL(lockedUrl).hostname
    } catch {
      return false
    }

    const mainFrame = getMainFrameResourceType()
    const removeRuleIds =
      allowRuleId !== undefined ? [ruleId, allowRuleId] : [ruleId]
    const addRules: chrome.declarativeNetRequest.Rule[] = []

    const useStrictExactMatch =
      mode === "freeze" &&
      !allowSameDomain &&
      allowRuleId !== undefined &&
      canUseExactUrlFilter(lockedUrl)

    if (useStrictExactMatch) {
      addRules.push({
        id: allowRuleId,
        priority: 4,
        action: {
          type: getAllowActionType()
        },
        condition: {
          urlFilter: `|${stripUrlHash(lockedUrl)}|`,
          resourceTypes: [mainFrame],
          tabIds: [tabId]
        }
      })

      addRules.push({
        id: ruleId,
        priority: 3,
        action: {
          type: getRedirectActionType(),
          redirect: {
            url: lockedUrl
          }
        },
        condition: {
          urlFilter: "|http",
          resourceTypes: [mainFrame],
          tabIds: [tabId]
        }
      })
    } else {
      addRules.push({
        id: ruleId,
        priority: 3,
        action: {
          type: getRedirectActionType(),
          redirect: {
            url: lockedUrl
          }
        },
        condition: {
          urlFilter: "|http",
          resourceTypes: [mainFrame],
          tabIds: [tabId],
          ...(hostname ? { excludedRequestDomains: [hostname] } : {})
        }
      })
    }

    await chrome.declarativeNetRequest.updateSessionRules({
      removeRuleIds,
      addRules
    })

    return true
  } catch (error) {
    console.error(
      `Failed to apply freeze DNR session rule for tab ${tabId}`,
      error
    )
    return false
  }
}

/**
 * Remove session-scoped DNR freeze rule(s) for a specific tab slot atomically.
 */
export const removeTabFreezeRule = async (
  ruleId: number,
  allowRuleId?: number
): Promise<boolean> => {
  if (!hasSessionDnrApi()) {
    return false
  }

  try {
    const removeRuleIds =
      allowRuleId !== undefined ? [ruleId, allowRuleId] : [ruleId]
    await chrome.declarativeNetRequest.updateSessionRules({
      removeRuleIds
    })
    return true
  } catch (error) {
    console.error(`Failed to remove freeze DNR session rule ${ruleId}`, error)
    return false
  }
}

/**
 * Query all active session DNR rule IDs in the freeze-tab partition (30000-39999).
 */
export const getFreezeSessionRuleIds = async (): Promise<number[]> => {
  if (
    !hasSessionDnrApi() ||
    typeof chrome.declarativeNetRequest.getSessionRules !== "function"
  ) {
    return []
  }

  try {
    const existingRules = await chrome.declarativeNetRequest.getSessionRules()
    return existingRules
      .filter(
        (rule) =>
          rule.id >= FREEZE_RULE_ID_OFFSET && rule.id < FREEZE_RULE_ID_LIMIT
      )
      .map((rule) => rule.id)
  } catch (error) {
    console.error("Failed to list freeze DNR session rules", error)
    return []
  }
}

/**
 * Remove specific session rule IDs belonging to the freeze partition.
 */
export const removeFreezeRuleIds = async (
  ruleIds: number[]
): Promise<boolean> => {
  if (!hasSessionDnrApi() || ruleIds.length === 0) {
    return ruleIds.length === 0
  }

  try {
    await chrome.declarativeNetRequest.updateSessionRules({
      removeRuleIds: ruleIds
    })
    return true
  } catch (error) {
    console.error("Failed to remove freeze DNR session rule IDs", error)
    return false
  }
}

/**
 * Remove all session rules belonging to the freeze-tab partition (30000-39999).
 */
export const removeAllFreezeRules = async (): Promise<boolean> => {
  if (!hasSessionDnrApi()) {
    return false
  }

  try {
    const freezeIds = await getFreezeSessionRuleIds()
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
