import {
  applyBlockRules,
  createId,
  getCurrentState,
  saveCurrentState,
  toIsoNow,
  type BlockedDomain
} from "../../core"

const DOMAIN_REGEX =
  /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/

export const normalizeDomainString = (input: string): string => {
  let domain = input.trim().toLowerCase()
  if (domain.startsWith("http://") || domain.startsWith("https://")) {
    try {
      domain = new URL(domain).hostname.toLowerCase()
    } catch {
      // ignore
    }
  }
  if (domain.startsWith("www.")) {
    domain = domain.slice(4)
  }
  return domain
}

export const validateDomain = (
  domain: string,
  blockedDomains: BlockedDomain[],
  editingId: string | null = null
): { valid: boolean; domain?: string; error?: string } => {
  const normalized = normalizeDomainString(domain)

  if (!normalized) {
    return { valid: false, error: "Domain cannot be empty." }
  }

  const parts = normalized.split(".")
  if (parts.length < 2 || parts.some((item) => item.trim().length === 0)) {
    return {
      valid: false,
      error: "Domain must have at least two segments (example.com)."
    }
  }

  if (!DOMAIN_REGEX.test(normalized)) {
    return { valid: false, error: "Domain format is invalid." }
  }

  const exists = blockedDomains.some(
    (entry) =>
      entry.domain.toLowerCase() === normalized && entry.id !== editingId
  )

  if (exists) {
    return { valid: false, error: "Domain already exists." }
  }

  return { valid: true, domain: normalized }
}

export const createBlockedDomain = (domain: string): BlockedDomain => ({
  id: createId(),
  domain: normalizeDomainString(domain),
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
): Promise<{ success: boolean; domain?: string; error?: string; list: BlockedDomain[] }> => {
  const list = currentList ? [...currentList] : await loadBlockedDomains()
  const validation = validateDomain(domain, list)

  if (!validation.valid || !validation.domain) {
    return { success: false, error: validation.error ?? "Invalid domain.", list }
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
    } else if (validation.error?.toLowerCase().includes("already exists")) {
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
): Promise<{ success: boolean; domain?: string; error?: string; list: BlockedDomain[] }> => {
  const list = currentList ? [...currentList] : await loadBlockedDomains()
  const validation = validateDomain(newDomain, list, id)

  if (!validation.valid || !validation.domain) {
    return { success: false, error: validation.error ?? "Invalid domain.", list }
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

export const clearAllBlockedDomains = async (): Promise<BlockedDomain[]> => {
  return saveAndApplyBlockedDomains([])
}
