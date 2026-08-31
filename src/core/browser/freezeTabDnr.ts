export const FREEZE_RULE_ID_OFFSET = 30000
export const FREEZE_RULE_ID_LIMIT = 40000

export const getFreezeRuleId = (tabId: number): number => {
  return FREEZE_RULE_ID_OFFSET + (Math.abs(tabId) % 10000)
}

const hasDnrApi = () =>
  typeof chrome !== "undefined" &&
  typeof chrome.declarativeNetRequest !== "undefined" &&
  typeof chrome.declarativeNetRequest.updateDynamicRules === "function"

/**
 * Apply dynamic DNR block rule for a specific tab ID
 */
export const applyTabFreezeRule = async (
  tabId: number,
  ruleId: number
): Promise<boolean> => {
  if (!hasDnrApi()) {
    return false
  }

  try {
    const rule: chrome.declarativeNetRequest.Rule = {
      id: ruleId,
      priority: 3,
      action: {
        type: chrome.declarativeNetRequest.RuleActionType.BLOCK
      },
      condition: {
        urlFilter: "*",
        resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME],
        tabIds: [tabId]
      }
    }

    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [ruleId],
      addRules: [rule]
    })

    return true
  } catch (error) {
    console.error(`Failed to apply freeze DNR rule for tab ${tabId}`, error)
    return false
  }
}

/**
 * Remove dynamic DNR freeze rule for a specific rule ID
 */
export const removeTabFreezeRule = async (ruleId: number): Promise<boolean> => {
  if (!hasDnrApi()) {
    return false
  }

  try {
    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: [ruleId]
    })
    return true
  } catch (error) {
    console.error(`Failed to remove freeze DNR rule ${ruleId}`, error)
    return false
  }
}

/**
 * Remove all dynamic rules belonging to the freeze-tab partition (30000-39999)
 */
export const removeAllFreezeRules = async (): Promise<boolean> => {
  if (!hasDnrApi()) {
    return false
  }

  try {
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules()
    const freezeIds = existingRules
      .filter(
        (rule) =>
          rule.id >= FREEZE_RULE_ID_OFFSET && rule.id < FREEZE_RULE_ID_LIMIT
      )
      .map((rule) => rule.id)

    if (freezeIds.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: freezeIds
      })
    }

    return true
  } catch (error) {
    console.error("Failed to clean up freeze DNR rules", error)
    return false
  }
}
