import type { BlockedDomain, RedirectRule } from "../types"

const BLOCK_RULE_ID_OFFSET = 10000
const BLOCK_RULE_ID_LIMIT = 20000
const REDIRECT_RULE_ID_OFFSET = 20000
const REDIRECT_RULE_ID_LIMIT = 30000
const LEGACY_REDIRECT_RULE_ID_OFFSET = 100000
const MAX_REGEX_BLOCK_RULES = 900
const MAX_REGEX_FILTER_LENGTH = 1024

const escapeRegex = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const wildcardToRegex = (value: string): string =>
  value.split("*").map(escapeRegex).join(".*")

export const buildMainFrameRegexFilter = (
  pattern: string
): string | null => {
  const trimmed = pattern.trim()
  if (!trimmed) {
    return null
  }

  let expr: string
  if (trimmed.includes("*")) {
    if (trimmed.startsWith("*://")) {
      expr = `^https?://${wildcardToRegex(trimmed.slice(4))}`
    } else if (/^https?:\/\//i.test(trimmed)) {
      expr = `^${wildcardToRegex(trimmed)}`
    } else {
      expr = `^https?://.*${wildcardToRegex(trimmed)}`
    }
  } else if (trimmed.includes("/")) {
    const cleanPattern = trimmed.replace(/^\*:\/\//, "").replace(/^\*\./, "")
    expr = `^https?://([^/?#]+\\.)?${escapeRegex(cleanPattern)}.*`
  } else {
    expr = `^https?://([^/?#]+\\.)?${escapeRegex(trimmed)}([/:?#].*)?$`
  }

  return expr.length <= MAX_REGEX_FILTER_LENGTH ? expr : null
}

const normalizeRedirectTargetBase = (targetUrl: string): string => {
  const trimmed = targetUrl.trim()
  if (trimmed.includes("?") || trimmed.includes("#")) {
    return trimmed
  }
  return trimmed.replace(/\/+$/, "")
}

export const buildRedirectPreservePathConfig = (
  rule: RedirectRule
): { regexFilter: string; regexSubstitution: string } | null => {
  const source = rule.fromUrl.trim()
  const target = rule.toUrl.trim()
  if (!source || !target) {
    return null
  }

  const hostExpr = source.includes("*")
    ? wildcardToRegex(source)
    : `(?:[^/?#]+\\.)?${escapeRegex(source)}`
  const regexFilter = `^https?://${hostExpr}((?:[/?#].*)?)$`
  if (regexFilter.length > MAX_REGEX_FILTER_LENGTH) {
    return null
  }

  const targetBase = normalizeRedirectTargetBase(target)
  return {
    regexFilter,
    regexSubstitution: `${targetBase}\\1`
  }
}

export const findMatchingRedirectRule = (
  url: string,
  redirectRules: RedirectRule[]
): RedirectRule | null => {
  if (!url || (!url.startsWith("http://") && !url.startsWith("https://"))) {
    return null
  }

  const lowerUrl = url.toLowerCase()
  for (const rule of redirectRules) {
    if (rule.enabled === false) continue
    const pattern = rule.fromUrl.trim().toLowerCase()
    if (!pattern) continue

    const hostExpr = pattern.includes("*")
      ? wildcardToRegex(pattern)
      : `(?:[^/?#]+\\.)?${escapeRegex(pattern)}`
    try {
      const regex = new RegExp(`^https?://${hostExpr}(?:[/?#]|$)`, "i")
      if (regex.test(lowerUrl)) {
        return rule
      }
    } catch {
      continue
    }
  }

  return null
}

const getBlockedPageUrl = (): string | null => {
  if (
    typeof chrome !== "undefined" &&
    typeof chrome.runtime?.getURL === "function"
  ) {
    return chrome.runtime.getURL("blocked.html")
  }
  return null
}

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
    // Sub-resources (scripts, images, fetch, sub-frames, etc.) -> Block immediately
    const subResourceTypes = resourceTypes.filter(
      (t) => t !== chrome.declarativeNetRequest.ResourceType.MAIN_FRAME
    )
    const blockedPageUrl = getBlockedPageUrl()
    let nextRuleId = BLOCK_RULE_ID_OFFSET
    let regexRuleCount = 0

    for (const item of activeDomains) {
      if (nextRuleId >= BLOCK_RULE_ID_LIMIT) {
        break
      }

      const pattern = item.domain.trim()
      if (!pattern) {
        continue
      }

      // Check if item is a URL path pattern (contains a slash after domain) or custom wildcard
      const hasPath = pattern.includes("/")
      const hasWildcard = pattern.includes("*")

      // Generate urlFilters for main frame fallback and sub-resources block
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

      // Main frame navigation -> Redirect to blocked page, preserving the full
      // requested URL via regexSubstitution when supported and within regex limits.
      const regexFilter =
        blockedPageUrl && regexRuleCount < MAX_REGEX_BLOCK_RULES
          ? buildMainFrameRegexFilter(pattern)
          : null

      if (blockedPageUrl && regexFilter) {
        regexRuleCount += 1
        addRules.push({
          id: nextRuleId++,
          priority: 2,
          action: {
            type: chrome.declarativeNetRequest.RuleActionType.REDIRECT,
            redirect: {
              regexSubstitution: `${blockedPageUrl}?rule=${encodeURIComponent(pattern)}&url=\\0`
            }
          },
          condition: {
            regexFilter,
            isUrlFilterCaseSensitive: false,
            resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME]
          }
        })
      } else {
        for (const filter of mainFilters) {
          if (nextRuleId >= BLOCK_RULE_ID_LIMIT) {
            break
          }
          addRules.push({
            id: nextRuleId++,
            priority: 2,
            action: {
              type: chrome.declarativeNetRequest.RuleActionType.REDIRECT,
              redirect: {
                extensionPath: `/blocked.html?url=${encodeURIComponent(pattern)}`
              }
            },
            condition: {
              urlFilter: filter,
              resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME]
            }
          })
        }
      }

      // Sub-resources block
      for (const filter of subFilters) {
        if (nextRuleId >= BLOCK_RULE_ID_LIMIT) {
          break
        }
        addRules.push({
          id: nextRuleId++,
          priority: 1,
          action: { type: chrome.declarativeNetRequest.RuleActionType.BLOCK },
          condition: {
            urlFilter: filter,
            resourceTypes: subResourceTypes
          }
        })
      }
    }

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

    let regexRuleCount = 0
    const addRules: chrome.declarativeNetRequest.Rule[] = activeRules.map(
      (rule, index) => {
        const preserveConfig =
          rule.preservePath && regexRuleCount < MAX_REGEX_BLOCK_RULES
            ? buildRedirectPreservePathConfig(rule)
            : null

        if (preserveConfig) {
          regexRuleCount += 1
          return {
            id: REDIRECT_RULE_ID_OFFSET + index + 1,
            priority: 1,
            action: {
              type: chrome.declarativeNetRequest.RuleActionType.REDIRECT,
              redirect: {
                regexSubstitution: preserveConfig.regexSubstitution
              }
            },
            condition: {
              regexFilter: preserveConfig.regexFilter,
              isUrlFilterCaseSensitive: false,
              resourceTypes: [
                chrome.declarativeNetRequest.ResourceType.MAIN_FRAME
              ]
            }
          }
        }

        return {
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
        }
      }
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
