import { applyBlockRules } from "../../core/browser/dnr"
import type { LocalizedMessage } from "../../core/i18n/types"
import { getCurrentState, saveCurrentState } from "../../core/storage/stateStore"
import type { BlockedDomain } from "../../core/types"
import { toIsoNow } from "../../core/utils/date"
import { createId } from "../../core/utils/id"

const DOMAIN_REGEX =
  /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/

export const normalizeDomainOrUrl = (input: string): string => {
  let text = input.trim()
  if (!text) return ""

  // Preserve explicit wildcard scheme patterns (e.g. "*://example.com/*") for DNR urlFilter
  if (text.startsWith("*://")) {
    return text.toLowerCase()
  }

  // If text starts with www., strip it
  if (text.toLowerCase().startsWith("www.")) {
    text = text.slice(4)
  }

  // Parse as URL (prepending https:// if protocol is missing)
  const toParse =
    text.startsWith("http://") || text.startsWith("https://")
      ? text
      : `https://${text}`

  try {
    const parsed = new URL(toParse)
    let hostname = parsed.hostname.toLowerCase()
    if (hostname.startsWith("www.")) {
      hostname = hostname.slice(4)
    }
    let pathname = parsed.pathname
    if (pathname.length > 1 && pathname.endsWith("/")) {
      pathname = pathname.slice(0, -1)
    }
    const search = parsed.search || ""
    if ((!pathname || pathname === "/") && !search) {
      return hostname
    }
    return `${hostname}${pathname === "/" ? "" : pathname}${search}`
  } catch {
    // If URL parsing fails, fallback to simple clean string
    if (text.endsWith("/") && !text.includes("?")) {
      text = text.slice(0, -1)
    }
    return text
  }
}

export const validateDomain = (
  rawInput: string,
  blockedDomains: BlockedDomain[],
  editingId: string | null = null
): {
  valid: boolean
  domain?: string
  error?: string
  reason?: "duplicate" | "invalid"
} & LocalizedMessage => {
  const normalized = normalizeDomainOrUrl(rawInput)

  if (!normalized) {
    return {
      valid: false,
      error: "Input cannot be empty.",
      messageKey: "blockSite.validation.empty",
      reason: "invalid"
    }
  }

  // Check if it has a path or wildcard pattern
  if (normalized.includes("/") || normalized.includes("*")) {
    // Extract base domain portion to verify it's a valid host
    const withoutScheme = normalized.replace(/^\*:\/\//, "")
    const hostPart = withoutScheme
      .split("/")[0]
      .replace(/^\*\.?/, "")
      .split(":")[0]
    if (hostPart && !DOMAIN_REGEX.test(hostPart)) {
      return {
        valid: false,
        error: "Invalid domain/host in URL pattern.",
        messageKey: "blockSite.validation.invalidHost",
        reason: "invalid"
      }
    }
  } else {
    // Plain domain validation
    const parts = normalized.split(".")
    if (parts.length < 2 || parts.some((item) => item.trim().length === 0)) {
      return {
        valid: false,
        error: "Domain must have at least two segments (e.g. example.com).",
        messageKey: "blockSite.validation.minSegments",
        reason: "invalid"
      }
    }

    if (!DOMAIN_REGEX.test(normalized)) {
      return {
        valid: false,
        error: "Domain format is invalid.",
        messageKey: "blockSite.validation.invalidFormat",
        reason: "invalid"
      }
    }
  }

  const normalizedLower = normalized.toLowerCase()
  const exists = blockedDomains.some(
    (entry) =>
      normalizeDomainOrUrl(entry.domain).toLowerCase() === normalizedLower &&
      entry.id !== editingId
  )

  if (exists) {
    return {
      valid: false,
      error: "This domain or pattern is already blocked.",
      messageKey: "blockSite.validation.duplicate",
      reason: "duplicate"
    }
  }

  return { valid: true, domain: normalized }
}

export const createBlockedDomain = (domain: string): BlockedDomain => ({
  id: createId(),
  domain: normalizeDomainOrUrl(domain),
  modifiedAt: toIsoNow()
})

export const parseBulkDomains = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

/**
 * High-level service functions for managing blocked domains.
 * All mutation functions apply declarativeNetRequest rules and persist state.
 */

export const loadBlockedDomains = async (): Promise<BlockedDomain[]> => {
  const state = await getCurrentState()
  return state.blockedDomains || []
}

export const saveAndApplyBlockedDomains = async (
  domains: BlockedDomain[]
): Promise<BlockedDomain[]> => {
  const state = await getCurrentState()
  await saveCurrentState({
    ...state,
    blockedDomains: domains
  })
  await applyBlockRules(domains)
  return domains
}

export const addSingleBlockedDomain = async (
  domain: string,
  currentList?: BlockedDomain[]
): Promise<
  {
    success: boolean
    domain?: string
    error?: string
    list: BlockedDomain[]
  } & LocalizedMessage
> => {
  const list = currentList ? [...currentList] : await loadBlockedDomains()
  const validation = validateDomain(domain, list)

  if (!validation.valid || !validation.domain) {
    return {
      success: false,
      error: validation.error ?? "Invalid domain.",
      messageKey: validation.messageKey ?? "blockSite.toasts.invalidDomain",
      list
    }
  }

  const nextList = [...list, createBlockedDomain(validation.domain)]
  await saveAndApplyBlockedDomains(nextList)
  return { success: true, domain: validation.domain, list: nextList }
}

export const addMultipleBlockedDomains = async (
  rawDomains: string[],
  currentList?: BlockedDomain[]
): Promise<{
  successCount: number
  addedDomains: string[]
  duplicates: string[]
  invalids: string[]
  list: BlockedDomain[]
}> => {
  const list = currentList ? [...currentList] : await loadBlockedDomains()
  const nextList = [...list]
  const addedDomains: string[] = []
  const duplicates: string[] = []
  const invalids: string[] = []

  for (const raw of rawDomains) {
    const validation = validateDomain(raw, nextList)
    if (validation.valid && validation.domain) {
      nextList.push(createBlockedDomain(validation.domain))
      addedDomains.push(validation.domain)
    } else if (validation.reason === "duplicate") {
      duplicates.push(raw)
    } else {
      invalids.push(raw)
    }
  }

  if (addedDomains.length > 0) {
    await saveAndApplyBlockedDomains(nextList)
  }

  return {
    successCount: addedDomains.length,
    addedDomains,
    duplicates,
    invalids,
    list: nextList
  }
}

export const updateBlockedDomain = async (
  id: string,
  newDomain: string,
  currentList?: BlockedDomain[]
): Promise<
  {
    success: boolean
    domain?: string
    error?: string
    list: BlockedDomain[]
  } & LocalizedMessage
> => {
  const list = currentList ? [...currentList] : await loadBlockedDomains()
  const validation = validateDomain(newDomain, list, id)

  if (!validation.valid || !validation.domain) {
    return {
      success: false,
      error: validation.error ?? "Invalid domain.",
      messageKey: validation.messageKey ?? "blockSite.toasts.invalidDomain",
      list
    }
  }

  const validatedDomain = validation.domain
  const updated = list.map((item) =>
    item.id === id
      ? {
          ...item,
          domain: validatedDomain,
          modifiedAt: toIsoNow()
        }
      : item
  )

  await saveAndApplyBlockedDomains(updated)
  return { success: true, domain: validatedDomain, list: updated }
}

export const toggleBlockedDomainEnable = async (
  id: string,
  currentList?: BlockedDomain[]
): Promise<{ list: BlockedDomain[]; target?: BlockedDomain }> => {
  const list = currentList ? [...currentList] : await loadBlockedDomains()
  let target: BlockedDomain | undefined

  const updated = list.map((item) => {
    if (item.id === id) {
      const nextState = item.enabled === false ? true : false
      target = {
        ...item,
        enabled: nextState,
        modifiedAt: toIsoNow()
      }
      return target
    }
    return item
  })

  await saveAndApplyBlockedDomains(updated)
  return { list: updated, target }
}

export const setMultipleBlockedDomainsEnabled = async (
  ids: Iterable<string>,
  enabled: boolean,
  currentList?: BlockedDomain[]
): Promise<{ list: BlockedDomain[]; updatedCount: number }> => {
  const idSet = new Set(ids)
  const list = currentList ? [...currentList] : await loadBlockedDomains()
  const now = toIsoNow()
  let updatedCount = 0

  const updated = list.map((item) => {
    if (!idSet.has(item.id)) return item
    const isCurrentlyEnabled = item.enabled !== false
    if (isCurrentlyEnabled === enabled) return item
    updatedCount += 1
    return {
      ...item,
      enabled,
      modifiedAt: now
    }
  })

  if (updatedCount > 0) {
    await saveAndApplyBlockedDomains(updated)
  }

  return { list: updated, updatedCount }
}

export const deleteBlockedDomain = async (
  id: string,
  currentList?: BlockedDomain[]
): Promise<{ list: BlockedDomain[]; removed?: BlockedDomain }> => {
  const list = currentList ? [...currentList] : await loadBlockedDomains()
  const removed = list.find((item) => item.id === id)
  const updated = list.filter((item) => item.id !== id)

  await saveAndApplyBlockedDomains(updated)
  return { list: updated, removed }
}

export const deleteMultipleBlockedDomains = async (
  ids: Iterable<string>,
  currentList?: BlockedDomain[]
): Promise<{ list: BlockedDomain[]; removedCount: number }> => {
  const idSet = new Set(ids)
  const list = currentList ? [...currentList] : await loadBlockedDomains()
  const updated = list.filter((item) => !idSet.has(item.id))
  const removedCount = list.length - updated.length

  if (removedCount > 0) {
    await saveAndApplyBlockedDomains(updated)
  }

  return { list: updated, removedCount }
}

export const clearAllBlockedDomains = async (): Promise<BlockedDomain[]> => {
  return saveAndApplyBlockedDomains([])
}
