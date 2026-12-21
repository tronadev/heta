import type { FreezeEntry, FreezeTabState } from "../types"
import { isValidFreezeMode } from "./freezeModes"

export const FREEZE_RULE_ID_OFFSET = 30000
export const FREEZE_RULE_ID_LIMIT = 40000
export const FREEZE_RULE_SLOT_STRIDE = 2
export const FREEZE_RULE_SLOT_COUNT =
  (FREEZE_RULE_ID_LIMIT - FREEZE_RULE_ID_OFFSET) / FREEZE_RULE_SLOT_STRIDE

/**
 * Normalize and strictly validate a target URL for Freeze / Anti-Redirect.
 * Accepts only http:// and https:// URLs with a non-empty hostname.
 * Automatically prepends https:// only when no explicit scheme is provided.
 */
export const normalizeFreezeTargetUrl = (rawUrl?: string | null): string | null => {
  if (!rawUrl) return null
  const trimmed = rawUrl.trim()
  if (!trimmed || /\s/.test(trimmed)) {
    return null
  }

  let candidate = trimmed
  if (trimmed.startsWith("//")) {
    candidate = `https:${trimmed}`
  } else if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    if (!/^https?:\/\//i.test(trimmed)) {
      return null
    }
  } else {
    candidate = `https://${trimmed}`
  }

  try {
    const parsed = new URL(candidate)
    if (
      (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
      !parsed.hostname
    ) {
      return null
    }
    return parsed.href
  } catch {
    return null
  }
}

/**
 * Strip the URL fragment (#hash) for DNR matching since fragments are never sent over the network.
 */
export const stripUrlHash = (url: string): string => {
  const hashIndex = url.indexOf("#")
  return hashIndex >= 0 ? url.slice(0, hashIndex) : url
}

/**
 * Compare two URLs for Freeze equivalence, ignoring #hash fragments,
 * hostname casing, and root trailing slash differences.
 */
export const isEquivalentFreezeUrl = (
  urlA?: string | null,
  urlB?: string | null
): boolean => {
  const normA = normalizeFreezeTargetUrl(urlA)
  const normB = normalizeFreezeTargetUrl(urlB)
  if (!normA || !normB) {
    return false
  }

  try {
    const a = new URL(normA)
    const b = new URL(normB)
    const pathA = a.pathname || "/"
    const pathB = b.pathname || "/"
    return (
      a.protocol === b.protocol &&
      a.hostname.toLowerCase() === b.hostname.toLowerCase() &&
      a.port === b.port &&
      pathA === pathB &&
      a.search === b.search
    )
  } catch {
    return false
  }
}

/**
 * Check whether two URLs share the same host, subdomain relationship, or bare domain
 * (ignoring a leading "www." prefix). Used during initial protected-tab load to allow
 * canonical redirects (e.g. google.com -> www.google.com) while rejecting ad redirects.
 */
export const isRelatedFreezeHost = (
  urlA?: string | null,
  urlB?: string | null
): boolean => {
  const normA = normalizeFreezeTargetUrl(urlA)
  const normB = normalizeFreezeTargetUrl(urlB)
  if (!normA || !normB) {
    return false
  }

  try {
    const hostA = new URL(normA).hostname.toLowerCase()
    const hostB = new URL(normB).hostname.toLowerCase()
    if (hostA === hostB) return true
    if (hostA.endsWith(`.${hostB}`) || hostB.endsWith(`.${hostA}`)) return true
    return hostA.replace(/^www\./, "") === hostB.replace(/^www\./, "")
  } catch {
    return false
  }
}

/**
 * Deterministic base rule ID for a tab within the 30000-39999 freeze partition.
 * Uses 2-ID slots so Freeze Mode can pair REDIRECT + exact ALLOW rules cleanly.
 */
export const getFreezeRuleId = (tabId: number): number => {
  const slot = Math.abs(Math.trunc(tabId)) % FREEZE_RULE_SLOT_COUNT
  return FREEZE_RULE_ID_OFFSET + slot * FREEZE_RULE_SLOT_STRIDE
}

/**
 * Allocate collision-free (ruleId, allowRuleId) pair for a tab in 30000-39999.
 * Reuses an existing entry's IDs for the same tabId, or linear-probes if another
 * live tab happens to share the same modulo slot (32-bit Chrome tab IDs).
 */
export const allocateFreezeRuleIds = (
  tabId: number,
  existingState: FreezeTabState
): { ruleId: number; allowRuleId: number } => {
  const existingForTab = existingState[String(tabId)]
  if (
    existingForTab &&
    typeof existingForTab.ruleId === "number" &&
    existingForTab.ruleId >= FREEZE_RULE_ID_OFFSET &&
    existingForTab.ruleId < FREEZE_RULE_ID_LIMIT - 1
  ) {
    const allowRuleId =
      typeof existingForTab.allowRuleId === "number" &&
      existingForTab.allowRuleId >= FREEZE_RULE_ID_OFFSET &&
      existingForTab.allowRuleId < FREEZE_RULE_ID_LIMIT &&
      existingForTab.allowRuleId !== existingForTab.ruleId
        ? existingForTab.allowRuleId
        : existingForTab.ruleId + 1
    return {
      ruleId: existingForTab.ruleId,
      allowRuleId
    }
  }

  const usedIds = new Set<number>()
  for (const entry of Object.values(existingState)) {
    if (entry.tabId === tabId) continue
    usedIds.add(entry.ruleId)
    if (typeof entry.allowRuleId === "number") {
      usedIds.add(entry.allowRuleId)
    }
  }

  const startSlot = Math.abs(Math.trunc(tabId)) % FREEZE_RULE_SLOT_COUNT
  for (let offset = 0; offset < FREEZE_RULE_SLOT_COUNT; offset += 1) {
    const slot = (startSlot + offset) % FREEZE_RULE_SLOT_COUNT
    const ruleId = FREEZE_RULE_ID_OFFSET + slot * FREEZE_RULE_SLOT_STRIDE
    const allowRuleId = ruleId + 1
    if (!usedIds.has(ruleId) && !usedIds.has(allowRuleId)) {
      return { ruleId, allowRuleId }
    }
  }

  const fallbackRuleId = getFreezeRuleId(tabId)
  return { ruleId: fallbackRuleId, allowRuleId: fallbackRuleId + 1 }
}

/**
 * Check whether a URL is safe to use inside DNR urlFilter exact matching (|url|).
 * Filters containing '|' or '^' have special anchor/separator meaning in DNR urlFilter.
 */
export const canUseExactUrlFilter = (url: string): boolean => {
  const withoutHash = stripUrlHash(url)
  return (
    withoutHash.length > 0 &&
    withoutHash.length <= 1020 &&
    !withoutHash.includes("|") &&
    !withoutHash.includes("^") &&
    !withoutHash.includes("*")
  )
}

/**
 * Sort freeze entries newest-first with NaN-safe timestamp comparison.
 */
export const sortFreezeEntries = (entries: FreezeEntry[]): FreezeEntry[] => {
  return [...entries].sort((a, b) => {
    const timeA = Date.parse(a.createdAt)
    const timeB = Date.parse(b.createdAt)
    const safeA = Number.isNaN(timeA) ? 0 : timeA
    const safeB = Number.isNaN(timeB) ? 0 : timeB
    return safeB - safeA
  })
}

/**
 * Normalize raw persisted freeze state, dropping invalid/corrupt records.
 */
export const normalizeFreezeState = (raw: unknown): FreezeTabState => {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {}
  }

  const normalized: FreezeTabState = {}
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!value || typeof value !== "object") continue
    const record = value as Partial<FreezeEntry>
    const tabId =
      typeof record.tabId === "number" && Number.isFinite(record.tabId)
        ? record.tabId
        : Number.parseInt(key, 10)
    if (!Number.isInteger(tabId) || tabId < 0) continue

    const lockedUrl = normalizeFreezeTargetUrl(record.lockedUrl)
    if (!lockedUrl) continue

    if (!isValidFreezeMode(record.mode)) continue

    const ruleId =
      typeof record.ruleId === "number" &&
      record.ruleId >= FREEZE_RULE_ID_OFFSET &&
      record.ruleId < FREEZE_RULE_ID_LIMIT
        ? record.ruleId
        : getFreezeRuleId(tabId)

    const allowRuleId =
      typeof record.allowRuleId === "number" &&
      record.allowRuleId >= FREEZE_RULE_ID_OFFSET &&
      record.allowRuleId < FREEZE_RULE_ID_LIMIT &&
      record.allowRuleId !== ruleId
        ? record.allowRuleId
        : undefined

    normalized[String(tabId)] = {
      tabId,
      lockedUrl,
      title:
        typeof record.title === "string" && record.title.trim()
          ? record.title
          : lockedUrl,
      mode: record.mode,
      ruleId,
      ...(allowRuleId !== undefined ? { allowRuleId } : {}),
      createdAt:
        typeof record.createdAt === "string" && record.createdAt.trim()
          ? record.createdAt
          : new Date(0).toISOString()
    }
  }

  return normalized
}

const USER_INITIATED_TRANSITION_TYPES = new Set([
  "typed",
  "auto_bookmark",
  "generated",
  "keyword",
  "keyword_generated"
])

/**
 * Determine whether a webNavigation.onCommitted transition was initiated directly
 * through browser chrome (Omnibox, Bookmark, Back/Forward).
 * Reload is intentionally excluded so Anti-Redirect stays active during page reload.
 */
export const isUserInitiatedBrowserTransition = (
  transitionType?: string,
  transitionQualifiers?: string[]
): boolean => {
  if (transitionType && USER_INITIATED_TRANSITION_TYPES.has(transitionType)) {
    return true
  }

  if (Array.isArray(transitionQualifiers)) {
    return transitionQualifiers.some(
      (q) => q === "from_address_bar" || q === "forward_back"
    )
  }

  return false
}
