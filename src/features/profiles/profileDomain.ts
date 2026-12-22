import {
  createDefaultBatchUrlState,
  createId,
  extractLegacyProfileInstances,
  isValidInstanceOpenMode,
  LocalizedError,
  normalizeInstance,
  toIsoNow,
  type BatchUrlState,
  type BlockedDomain,
  type InstanceRecord,
  type LocalizedMessage,
  type ProfileData,
  type ProfileRecord,
  type RedirectRule
} from "../../core"
import { hasAnyProfileScope } from "./profileScopes"

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

const parseTimestamp = (iso?: string): number => {
  if (!iso) return 0
  const parsed = Date.parse(iso)
  return Number.isNaN(parsed) ? 0 : parsed
}

export const validateProfileName = (
  name: string,
  existing: ProfileRecord[],
  excludeId: string | null = null
): { valid: boolean; error?: string } & LocalizedMessage => {
  const trimmed = name.trim()
  if (!trimmed) {
    return {
      valid: false,
      error: "Profile name is required.",
      messageKey: "profiles.validation.nameRequired"
    }
  }

  if (trimmed.length < 2) {
    return {
      valid: false,
      error: "Profile name must be at least 2 characters.",
      messageKey: "profiles.validation.nameMinLength"
    }
  }

  const duplicate = existing.some(
    (profile) =>
      profile.id !== excludeId &&
      profile.name.toLowerCase() === trimmed.toLowerCase()
  )

  if (duplicate) {
    return {
      valid: false,
      error: "Profile name already exists.",
      messageKey: "profiles.validation.nameDuplicate"
    }
  }

  return { valid: true }
}

export const createProfile = (
  name: string,
  description: string,
  data: ProfileData
): ProfileRecord => ({
  id: createId(),
  name: name.trim(),
  description: description.trim(),
  data,
  modifiedAt: toIsoNow()
})

export const ensureUniqueName = (
  desiredName: string,
  existingNames: Set<string>
): string => {
  const base = desiredName.trim() || "Imported profile"
  let candidate = base
  let suffix = 1

  while (existingNames.has(candidate.toLowerCase())) {
    candidate = `${base} (${suffix})`
    suffix += 1
  }

  return candidate
}

export const sortProfiles = (
  profiles: ProfileRecord[],
  activeProfileId: string | null
): ProfileRecord[] =>
  [...profiles].sort((a, b) => {
    if (a.id === activeProfileId) return -1
    if (b.id === activeProfileId) return 1
    return parseTimestamp(b.modifiedAt) - parseTimestamp(a.modifiedAt)
  })

const sanitizeBatchUrl = (raw: unknown): BatchUrlState | undefined => {
  if (!isPlainObject(raw)) return undefined
  const defaults = createDefaultBatchUrlState()
  return {
    urlPattern:
      typeof raw.urlPattern === "string" ? raw.urlPattern : defaults.urlPattern,
    startId: typeof raw.startId === "string" ? raw.startId : defaults.startId,
    endId: typeof raw.endId === "string" ? raw.endId : defaults.endId,
    generatedUrls: Array.isArray(raw.generatedUrls)
      ? raw.generatedUrls.filter((item): item is string => typeof item === "string")
      : defaults.generatedUrls,
    batchSize:
      typeof raw.batchSize === "number" && Number.isFinite(raw.batchSize) && raw.batchSize > 0
        ? Math.floor(raw.batchSize)
        : defaults.batchSize,
    currentOpenIndex:
      typeof raw.currentOpenIndex === "number" &&
      Number.isFinite(raw.currentOpenIndex) &&
      raw.currentOpenIndex >= 0
        ? Math.floor(raw.currentOpenIndex)
        : defaults.currentOpenIndex,
    expanded:
      typeof raw.expanded === "boolean" ? raw.expanded : defaults.expanded
  }
}

const sanitizeBlockedDomains = (raw: unknown): BlockedDomain[] | undefined => {
  if (!Array.isArray(raw)) return undefined
  const now = toIsoNow()
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        isPlainObject(item) && typeof item.domain === "string" && item.domain.trim().length > 0
    )
    .map((item) => ({
      id: typeof item.id === "string" && item.id ? item.id : createId(),
      domain: (item.domain as string).trim(),
      ...(typeof item.enabled === "boolean" ? { enabled: item.enabled } : {}),
      modifiedAt:
        typeof item.modifiedAt === "string" && item.modifiedAt
          ? item.modifiedAt
          : now
    }))
}

const sanitizeRedirectRules = (raw: unknown): RedirectRule[] | undefined => {
  if (!Array.isArray(raw)) return undefined
  const now = toIsoNow()
  return raw
    .filter(
      (item): item is Record<string, unknown> =>
        isPlainObject(item) &&
        typeof item.fromUrl === "string" &&
        item.fromUrl.trim().length > 0 &&
        typeof item.toUrl === "string" &&
        item.toUrl.trim().length > 0
    )
    .map((item) => ({
      id: typeof item.id === "string" && item.id ? item.id : createId(),
      fromUrl: (item.fromUrl as string).trim(),
      toUrl: (item.toUrl as string).trim(),
      ...(typeof item.enabled === "boolean" ? { enabled: item.enabled } : {}),
      ...(typeof item.preservePath === "boolean"
        ? { preservePath: item.preservePath }
        : {}),
      modifiedAt:
        typeof item.modifiedAt === "string" && item.modifiedAt
          ? item.modifiedAt
          : now
    }))
}

const sanitizeInstances = (raw: unknown): InstanceRecord[] | undefined => {
  if (!Array.isArray(raw)) return undefined
  return raw
    .filter((item): item is Record<string, unknown> => isPlainObject(item))
    .map((item) => normalizeInstance(item as Partial<InstanceRecord>))
}

export const sanitizeProfileData = (raw: unknown): ProfileData | null => {
  if (!isPlainObject(raw)) return null

  const data: ProfileData = {}

  const batchUrl = sanitizeBatchUrl(raw.batchUrl)
  if (batchUrl !== undefined) {
    data.batchUrl = batchUrl
  }

  if (typeof raw.exportFormat === "string") {
    data.exportFormat = raw.exportFormat
  }

  const blockedDomains = sanitizeBlockedDomains(raw.blockedDomains)
  if (blockedDomains !== undefined) {
    data.blockedDomains = blockedDomains
  }

  const redirectRules = sanitizeRedirectRules(raw.redirectRules)
  if (redirectRules !== undefined) {
    data.redirectRules = redirectRules
  }

  const extractedInstances = extractLegacyProfileInstances(raw.instances)
  const instances = sanitizeInstances(extractedInstances.instances)
  if (instances !== undefined) {
    data.instances = instances
  }

  if (isValidInstanceOpenMode(raw.instanceOpenMode)) {
    data.instanceOpenMode = raw.instanceOpenMode
  } else if (typeof raw.instanceAppendMode === "boolean") {
    data.instanceOpenMode = raw.instanceAppendMode ? "append" : "replace"
  } else if (typeof extractedInstances.legacyAppendMode === "boolean") {
    data.instanceOpenMode = extractedInstances.legacyAppendMode
      ? "append"
      : "replace"
  }

  return hasAnyProfileScope(data) ? data : null
}

export const normalizeProfileRecord = (
  raw: unknown
): ProfileRecord | null => {
  if (!isPlainObject(raw)) return null
  const sanitizedData = sanitizeProfileData(raw.data)
  if (!sanitizedData) return null

  return {
    id: typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : createId(),
    name:
      typeof raw.name === "string" && raw.name.trim()
        ? raw.name.trim()
        : "Untitled Profile",
    description: typeof raw.description === "string" ? raw.description : "",
    data: sanitizedData,
    modifiedAt:
      typeof raw.modifiedAt === "string" && raw.modifiedAt
        ? raw.modifiedAt
        : toIsoNow()
  }
}

export interface ImportedProfileCandidate {
  id?: string
  name: string
  description: string
  modifiedAt: string
  data: ProfileData
}

export const parseImportedProfilesJson = (
  rawText: string
): ImportedProfileCandidate[] => {
  const parsed = JSON.parse(rawText) as unknown
  const incoming = Array.isArray(parsed) ? parsed : [parsed]

  const candidates: ImportedProfileCandidate[] = []

  for (const item of incoming) {
    if (!isPlainObject(item)) continue
    const data = sanitizeProfileData(item.data)
    if (!data) continue

    candidates.push({
      id: typeof item.id === "string" && item.id.trim() ? item.id.trim() : undefined,
      name:
        typeof item.name === "string" && item.name.trim()
          ? item.name.trim()
          : "Imported profile",
      description: typeof item.description === "string" ? item.description : "",
      modifiedAt:
        typeof item.modifiedAt === "string" && item.modifiedAt
          ? item.modifiedAt
          : toIsoNow(),
      data
    })
  }

  if (candidates.length === 0) {
    throw new LocalizedError(
      "No valid profiles found in JSON file.",
      "profiles.messages.noValidProfilesInJson"
    )
  }

  return candidates
}
