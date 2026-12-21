import type {
  InstanceOpenMode,
  InstanceRecord,
  PersistedCurrentState,
  ProfileData,
  ProfileScopeId,
  ProfileScopeSelection
} from "../../core"

export interface ProfileSnapshotSource {
  currentState: PersistedCurrentState
  instances: InstanceRecord[]
  instanceOpenMode: InstanceOpenMode
}

export interface ProfileScopeDefinition {
  id: ProfileScopeId
  label: string
  description: string
  hasScope: (data: ProfileData) => boolean
  formatSummary: (data: ProfileData) => string
  capture: (source: ProfileSnapshotSource) => Partial<ProfileData>
  pickFromExisting: (data: ProfileData) => Partial<ProfileData>
}

const formatArraySummary = (label: string, count: number): string =>
  count > 0 ? `${label} (${count})` : `${label} (empty — clears current)`

export const PROFILE_SCOPE_DEFINITIONS: readonly ProfileScopeDefinition[] = [
  {
    id: "batchUrl",
    label: "Batch Links",
    description: "Batch Links",
    hasScope: (data) => data.batchUrl !== undefined,
    formatSummary: (data) => {
      const count = data.batchUrl?.generatedUrls?.length ?? 0
      if (count > 0) return `Batch Links (${count} URLs)`
      if (data.batchUrl?.urlPattern) return "Batch Links (pattern)"
      return "Batch Links (empty — clears current)"
    },
    capture: ({ currentState }) => ({
      batchUrl: currentState.batchUrl
    }),
    pickFromExisting: (data) =>
      data.batchUrl !== undefined ? { batchUrl: data.batchUrl } : {}
  },
  {
    id: "extractor",
    label: "URL Extractor",
    description: "URL Extractor",
    hasScope: (data) => typeof data.exportFormat === "string",
    formatSummary: () => "URL Extractor",
    capture: ({ currentState }) => ({
      exportFormat: currentState.exportFormat
    }),
    pickFromExisting: (data) =>
      typeof data.exportFormat === "string"
        ? { exportFormat: data.exportFormat }
        : {}
  },
  {
    id: "blockSite",
    label: "Block Site",
    description: "Block Site",
    hasScope: (data) => Array.isArray(data.blockedDomains),
    formatSummary: (data) =>
      formatArraySummary(
        "Block Site",
        Array.isArray(data.blockedDomains) ? data.blockedDomains.length : 0
      ),
    capture: ({ currentState }) => ({
      blockedDomains: currentState.blockedDomains
    }),
    pickFromExisting: (data) =>
      Array.isArray(data.blockedDomains)
        ? { blockedDomains: data.blockedDomains }
        : {}
  },
  {
    id: "redirect",
    label: "Redirect Rules",
    description: "Redirect Rules",
    hasScope: (data) => Array.isArray(data.redirectRules),
    formatSummary: (data) =>
      formatArraySummary(
        "Redirect Rules",
        Array.isArray(data.redirectRules) ? data.redirectRules.length : 0
      ),
    capture: ({ currentState }) => ({
      redirectRules: currentState.redirectRules
    }),
    pickFromExisting: (data) =>
      Array.isArray(data.redirectRules)
        ? { redirectRules: data.redirectRules }
        : {}
  },
  {
    id: "instances",
    label: "Instances",
    description: "Instances (Saved workspaces & tabs)",
    hasScope: (data) => Array.isArray(data.instances),
    formatSummary: (data) =>
      formatArraySummary(
        "Instances",
        Array.isArray(data.instances) ? data.instances.length : 0
      ),
    capture: ({ instances, instanceOpenMode }) => ({
      instances,
      instanceOpenMode
    }),
    pickFromExisting: (data) => {
      if (!Array.isArray(data.instances)) return {}
      return {
        instances: data.instances,
        ...(data.instanceOpenMode !== undefined
          ? { instanceOpenMode: data.instanceOpenMode }
          : {}),
        ...(data.instanceAppendMode !== undefined
          ? { instanceAppendMode: data.instanceAppendMode }
          : {})
      }
    }
  }
] as const

export const PROFILE_SCOPE_MAP: Record<ProfileScopeId, ProfileScopeDefinition> =
  PROFILE_SCOPE_DEFINITIONS.reduce(
    (acc, def) => {
      acc[def.id] = def
      return acc
    },
    {} as Record<ProfileScopeId, ProfileScopeDefinition>
  )

export const DEFAULT_PROFILE_SCOPES: ProfileScopeSelection = {
  batchUrl: true,
  extractor: true,
  blockSite: true,
  redirect: true,
  instances: true
}

export const extractProfileScopeSelection = (
  data: ProfileData
): ProfileScopeSelection => ({
  batchUrl: PROFILE_SCOPE_MAP.batchUrl.hasScope(data),
  extractor: PROFILE_SCOPE_MAP.extractor.hasScope(data),
  blockSite: PROFILE_SCOPE_MAP.blockSite.hasScope(data),
  redirect: PROFILE_SCOPE_MAP.redirect.hasScope(data),
  instances: PROFILE_SCOPE_MAP.instances.hasScope(data)
})

export const getIncludedProfileScopes = (
  data: ProfileData
): ProfileScopeDefinition[] =>
  PROFILE_SCOPE_DEFINITIONS.filter((def) => def.hasScope(data))

export const hasAnyProfileScope = (data: ProfileData): boolean =>
  PROFILE_SCOPE_DEFINITIONS.some((def) => def.hasScope(data))

export const buildProfileDataForScopes = (
  scopes: ProfileScopeSelection,
  source: ProfileSnapshotSource,
  existingData?: ProfileData
): ProfileData => {
  const result: ProfileData = {}

  for (const def of PROFILE_SCOPE_DEFINITIONS) {
    if (!scopes[def.id]) continue

    if (existingData && def.hasScope(existingData)) {
      Object.assign(result, def.pickFromExisting(existingData))
    } else {
      Object.assign(result, def.capture(source))
    }
  }

  return result
}

export const hasPersistedCurrentStateScope = (data: ProfileData): boolean =>
  data.batchUrl !== undefined ||
  typeof data.exportFormat === "string" ||
  Array.isArray(data.blockedDomains) ||
  Array.isArray(data.redirectRules)

/**
 * Selectively merges profile fields into the current persisted state.
 * Unselected scopes remain intact, and instance fields never leak into CURRENT_STATE.
 */
export const mergeProfileIntoCurrentState = (
  base: PersistedCurrentState,
  data: ProfileData
): PersistedCurrentState => ({
  batchUrl: data.batchUrl !== undefined ? data.batchUrl : base.batchUrl,
  exportFormat:
    typeof data.exportFormat === "string"
      ? data.exportFormat
      : base.exportFormat,
  blockedDomains: Array.isArray(data.blockedDomains)
    ? data.blockedDomains
    : base.blockedDomains,
  redirectRules: Array.isArray(data.redirectRules)
    ? data.redirectRules
    : base.redirectRules
})
