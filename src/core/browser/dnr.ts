import type { BlockedDomain, RedirectRule } from "../types"

const BLOCK_RULE_ID_OFFSET = 10000
const BLOCK_RULE_ID_LIMIT = 20000
const REDIRECT_RULE_ID_OFFSET = 20000
const REDIRECT_RULE_ID_LIMIT = 30000
const LEGACY_REDIRECT_RULE_ID_OFFSET = 100000

const getCommonResourceTypes = (): chrome.declarativeNetRequest.ResourceType[] => {
  const { ResourceType } = chrome.declarativeNetRequest

  return [
    ResourceType.MAIN_FRAME,
    ResourceType.SUB_FRAME,
    ResourceType.STYLESHEET,
    ResourceType.SCRIPT,
    ResourceType.IMAGE,
    ResourceType.FONT,
    ResourceType.OBJECT,
    ResourceType.XMLHTTPREQUEST,
    ResourceType.PING,
    ResourceType.CSP_REPORT,
    ResourceType.MEDIA,
    ResourceType.WEBSOCKET,
    ResourceType.OTHER
  ]
}

const hasDnrApi = () =>
  typeof chrome !== "undefined" &&
  typeof chrome.declarativeNetRequest !== "undefined" &&
  typeof chrome.declarativeNetRequest.updateDynamicRules === "function"

const getDynamicRules = async (): Promise<chrome.declarativeNetRequest.Rule[]> => {
  if (!hasDnrApi()) {
    return []
  }

  return chrome.declarativeNetRequest.getDynamicRules()
}

export const applyBlockRules = async (
  blockedDomains: BlockedDomain[]
): Promise<{ success: boolean; message: string }> => {
  if (!hasDnrApi()) {
    return {
      success: false,
      message: "declarativeNetRequest API unavailable in this runtime"
    }
  }

  try {
    const resourceTypes = getCommonResourceTypes()
    const existingRules = await getDynamicRules()
    const removableIds = existingRules
      .filter(
        (rule) =>
          (rule.id >= BLOCK_RULE_ID_OFFSET &&
            rule.id < BLOCK_RULE_ID_LIMIT) ||
          rule.id < BLOCK_RULE_ID_OFFSET
      )
      .map((rule) => rule.id)

    const activeDomains = blockedDomains.filter((item) => item.enabled !== false)

    if (activeDomains.length === 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: removableIds
      })
      return { success: true, message: "All block rules cleared." }
    }

    const addRules: chrome.declarativeNetRequest.Rule[] = []

    activeDomains.forEach((item, index) => {
      const pattern = item.domain.trim()
      if (!pattern) {
        return
      }

      // Check if item is a URL path pattern (contains a slash after domain) or custom wildcard
      const hasPath = pattern.includes("/")
      const hasWildcard = pattern.includes("*")

      // Generate urlFilters for main frame redirect and sub-resources block
      let mainFilters: string[] = []
      let subFilters: string[] = []

      if (hasWildcard) {
        mainFilters = [pattern]
        subFilters = [pattern]
      } else if (hasPath) {
        // e.g. "youtube.com/shorts" -> match "*://*.youtube.com/shorts*" and "*://youtube.com/shorts*"
        const cleanPattern = pattern.replace(/^\*:\/\//, "").replace(/^\*\./, "")
        mainFilters = [
          `*://*.${cleanPattern}*`,
          `*://${cleanPattern}*`
        ]
        subFilters = [
          `*://*.${cleanPattern}*`,
          `*://${cleanPattern}*`
        ]
      } else {
        // Standard domain blocking
        mainFilters = [
          `*://*.${pattern}/*`,
          `*://${pattern}/*`
        ]
        subFilters = [
          `*://*.${pattern}/*`,
          `*://${pattern}/*`
        ]
      }

      // Sub-resources (scripts, images, fetch, sub-frames, etc.) -> Block immediately
      const subResourceTypes = resourceTypes.filter(
        (t) => t !== chrome.declarativeNetRequest.ResourceType.MAIN_FRAME
      )

      // Main frame navigation -> Redirect to stylish blocked page
      mainFilters.forEach((filter, fIndex) => {
        addRules.push({
          id: BLOCK_RULE_ID_OFFSET + index * 10 + fIndex + 1,
          priority: 2,
          action: {
            type: chrome.declarativeNetRequest.RuleActionType.REDIRECT,
            redirect: {
              extensionPath: `/tabs/blocked.html?url=${encodeURIComponent(pattern)}`
            }
          },
          condition: {
            urlFilter: filter,
            resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME]
          }
        })
      })

      // Sub-resources block
      subFilters.forEach((filter, fIndex) => {
        addRules.push({
          id: BLOCK_RULE_ID_OFFSET + index * 10 + fIndex + 5,
          priority: 1,
          action: { type: chrome.declarativeNetRequest.RuleActionType.BLOCK },
          condition: {
            urlFilter: filter,
            resourceTypes: subResourceTypes
          }
        })
      })
    })

    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: removableIds,
      addRules
    })

    return {
      success: true,
      message: `Applied ${activeDomains.length} active block rule(s).`
    }
  } catch (error) {
    console.error("Failed to apply block rules", error)
    return {
      success: false,
      message: "Failed to apply block rules"
    }
  }
}

export const applyRedirectRules = async (
  redirectRules: RedirectRule[]
): Promise<{ success: boolean; message: string }> => {
  if (!hasDnrApi()) {
    return {
      success: false,
      message: "declarativeNetRequest API unavailable in this runtime"
    }
  }

  try {
    const resourceTypes = getCommonResourceTypes()
    const existingRules = await getDynamicRules()
    const removableIds = existingRules
      .filter(
        (rule) =>
          (rule.id >= REDIRECT_RULE_ID_OFFSET &&
            rule.id < REDIRECT_RULE_ID_LIMIT) ||
          rule.id >= LEGACY_REDIRECT_RULE_ID_OFFSET
      )
      .map((rule) => rule.id)

    const activeRules = redirectRules.filter((rule) => rule.enabled !== false)

    if (activeRules.length === 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: removableIds
      })
      return { success: true, message: "All redirect rules cleared." }
    }

    const addRules: chrome.declarativeNetRequest.Rule[] = activeRules.map(
      (rule, index) => ({
        id: REDIRECT_RULE_ID_OFFSET + index + 1,
        priority: 1,
        action: {
          type: chrome.declarativeNetRequest.RuleActionType.REDIRECT,
          redirect: {
            url: rule.toUrl
          }
        },
        condition: {
          urlFilter: rule.fromUrl.includes("*")
            ? rule.fromUrl
            : `*${rule.fromUrl}*`,
          resourceTypes
        }
      })
    )

    await chrome.declarativeNetRequest.updateDynamicRules({
      removeRuleIds: removableIds,
      addRules
    })

    return {
      success: true,
      message: `Applied ${activeRules.length} active redirect rule(s).`
    }
  } catch (error) {
    console.error("Failed to apply redirect rules", error)
    return {
      success: false,
      message: "Failed to apply redirect rules"
    }
  }
}
