import {
  isValidInstanceOpenMode,
  normalizeInstanceIcon,
  normalizeLegacyInstanceColor
} from "../../constants/instance"

export const LEGACY_ROOT_BATCH_KEYS = [
  "urlPattern",
  "startId",
  "endId",
  "generatedUrls",
  "batchSize",
  "currentOpenIndex"
] as const

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

export interface ExtractedLegacyProfileInstances {
  instances?: unknown[]
  legacyAppendMode?: boolean
  wasLegacyWrapper: boolean
}

/**
 * Extracts instances and optional legacy appendMode from either the v2 array
 * format or the v1.1.0 `{ appendMode, value: [...] }` wrapper object.
 */
export const extractLegacyProfileInstances = (
  raw: unknown
): ExtractedLegacyProfileInstances => {
  if (Array.isArray(raw)) {
    return { instances: raw, wasLegacyWrapper: false }
  }

  if (isPlainObject(raw) && Array.isArray(raw.value)) {
    return {
      instances: raw.value,
      ...(typeof raw.appendMode === "boolean"
        ? { legacyAppendMode: raw.appendMode }
        : {}),
      wasLegacyWrapper: true
    }
  }

  return { wasLegacyWrapper: false }
}

const promoteLegacyRootBatchFields = (
  container: Record<string, unknown>
): { next: Record<string, unknown>; changed: boolean } => {
  const hasLegacyKey = LEGACY_ROOT_BATCH_KEYS.some((key) => key in container)
  if (!hasLegacyKey) {
    return { next: container, changed: false }
  }

  const next: Record<string, unknown> = { ...container }
  const existingBatchUrl = isPlainObject(next.batchUrl) ? next.batchUrl : {}
  const mergedBatchUrl: Record<string, unknown> = { ...existingBatchUrl }
  let promoted = false

  for (const key of LEGACY_ROOT_BATCH_KEYS) {
    if (!(key in next)) continue
    if (mergedBatchUrl[key] === undefined && next[key] !== undefined) {
      mergedBatchUrl[key] = next[key]
      promoted = true
    }
    delete next[key]
  }

  if (promoted) {
    next.batchUrl = mergedBatchUrl
  }

  return { next, changed: true }
}

/**
 * Merges legacy v1.0/v1.1 flat batch fields and top-level rule keys into
 * `currentState` without overwriting non-empty v2 data.
 */
export const migrateLegacyCurrentState = (
  rawState: unknown,
  legacyBlocked: unknown,
  legacyRedirect: unknown
): { next: Record<string, unknown>; changed: boolean } => {
  const base = isPlainObject(rawState) ? { ...rawState } : {}
  const batchResult = promoteLegacyRootBatchFields(base)
  const next = batchResult.next
  let changed = batchResult.changed

  if (Array.isArray(legacyBlocked) && legacyBlocked.length > 0) {
    const currentBlocked = next.blockedDomains
    if (!Array.isArray(currentBlocked) || currentBlocked.length === 0) {
      next.blockedDomains = legacyBlocked
      changed = true
    }
  }

  if (Array.isArray(legacyRedirect) && legacyRedirect.length > 0) {
    const currentRedirect = next.redirectRules
    if (!Array.isArray(currentRedirect) || currentRedirect.length === 0) {
      next.redirectRules = legacyRedirect
      changed = true
    }
  }

  return { next, changed }
}

/**
 * Maps legacy v1.1.0 MUI icon names and Material palette hex colors on a
 * single instance record while preserving v2 and custom values.
 */
export const migrateLegacyInstanceRecord = (
  raw: unknown
): { next: unknown; changed: boolean } => {
  if (!isPlainObject(raw)) {
    return { next: raw, changed: false }
  }

  let changed = false
  const next: Record<string, unknown> = { ...raw }

  if (typeof raw.icon === "string") {
    const normalizedIcon = normalizeInstanceIcon(raw.icon)
    if (normalizedIcon !== raw.icon) {
      next.icon = normalizedIcon
      changed = true
    }
  }

  if (typeof raw.color === "string") {
    const normalizedColor = normalizeLegacyInstanceColor(raw.color)
    if (normalizedColor !== raw.color) {
      next.color = normalizedColor
      changed = true
    }
  }

  return changed ? { next, changed: true } : { next: raw, changed: false }
}

/**
 * Unwraps legacy v1.1.0 `profile.data.instances` objects, maps embedded
 * instance icons/colors, converts `instanceAppendMode` to `instanceOpenMode`,
 * and strips redundant root batch fields.
 */
export const migrateLegacyProfileRecord = (
  raw: unknown
): { next: unknown; changed: boolean } => {
  if (!isPlainObject(raw) || !isPlainObject(raw.data)) {
    return { next: raw, changed: false }
  }

  const batchResult = promoteLegacyRootBatchFields(raw.data)
  const data = batchResult.next
  let changed = batchResult.changed

  const extracted = extractLegacyProfileInstances(data.instances)
  if (extracted.wasLegacyWrapper) {
    data.instances = extracted.instances ?? []
    changed = true
  }

  if (Array.isArray(data.instances)) {
    let instancesChanged = false
    const migratedInstances = data.instances.map((item) => {
      const result = migrateLegacyInstanceRecord(item)
      if (result.changed) {
        instancesChanged = true
      }
      return result.next
    })
    if (instancesChanged) {
      data.instances = migratedInstances
      changed = true
    }
  }

  if (!isValidInstanceOpenMode(data.instanceOpenMode)) {
    if (typeof data.instanceAppendMode === "boolean") {
      data.instanceOpenMode = data.instanceAppendMode ? "append" : "replace"
      changed = true
    } else if (typeof extracted.legacyAppendMode === "boolean") {
      data.instanceOpenMode = extracted.legacyAppendMode ? "append" : "replace"
      changed = true
    }
  }

  if ("instanceAppendMode" in data) {
    delete data.instanceAppendMode
    changed = true
  }

  return changed
    ? { next: { ...raw, data }, changed: true }
    : { next: raw, changed: false }
}
