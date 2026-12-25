import {
  applyBlockRules,
  applyRedirectRules,
  downloadTextFile,
  getActiveProfileId,
  getCurrentState,
  getInstanceOpenMode,
  loadInstances,
  LocalizedError,
  reconcileLinkedInstanceAfterBulkReplace,
  replaceAllInstances,
  saveActiveProfileId,
  saveCurrentState,
  saveInstanceOpenMode,
  toIsoNow,
  type PersistedCurrentState,
  type ProfileOperationResult,
  type ProfileRecord,
  type ProfileScopeSelection
} from "../../core"
import {
  createProfile,
  parseImportedProfilesJson,
  validateProfileName
} from "./profileDomain"
import {
  appendImportedProfiles,
  deleteProfileRecord,
  loadProfiles,
  saveProfileRecord
} from "./profileRepository"
import {
  buildProfileDataForScopes,
  extractProfileScopeSelection,
  getIncludedProfileScopes,
  hasPersistedCurrentStateScope,
  mergeProfileIntoCurrentState,
  type ProfileSnapshotSource
} from "./profileScopes"

export {
  createProfile,
  deleteProfileRecord,
  loadProfiles,
  saveProfileRecord,
  validateProfileName
}

const buildSnapshotSource = async (
  currentState: PersistedCurrentState,
  includeInstances: boolean
): Promise<ProfileSnapshotSource> => {
  if (!includeInstances) {
    return {
      currentState,
      instances: [],
      instanceOpenMode: "append"
    }
  }

  const [instances, instanceOpenMode] = await Promise.all([
    loadInstances(),
    getInstanceOpenMode()
  ])

  return {
    currentState,
    instances,
    instanceOpenMode
  }
}

export const createProfileFromCurrentState = async (
  input: {
    name: string
    description: string
    scopes: ProfileScopeSelection
  },
  currentState: PersistedCurrentState
): Promise<ProfileOperationResult<ProfileRecord>> => {
  const existing = await loadProfiles()
  const validation = validateProfileName(input.name, existing)
  if (!validation.valid) {
    return {
      success: false,
      message: validation.error ?? "Invalid profile name.",
      messageKey: validation.messageKey ?? "profiles.formDialog.invalidName"
    }
  }

  if (!Object.values(input.scopes).some(Boolean)) {
    return {
      success: false,
      message: "Please select at least one scope to include in this profile.",
      messageKey: "profiles.formDialog.selectAtLeastOneScope"
    }
  }

  const source = await buildSnapshotSource(currentState, input.scopes.instances)
  const data = buildProfileDataForScopes(input.scopes, source)
  const newProfile = createProfile(input.name, input.description, data)

  const saved = await saveProfileRecord(newProfile)
  if (!saved) {
    return {
      success: false,
      message: "Failed to create profile.",
      messageKey: "profiles.formDialog.createFailed"
    }
  }

  await saveActiveProfileId(newProfile.id)
  return {
    success: true,
    message: `Created and activated "${newProfile.name}".`,
    messageKey: "profiles.messages.createdAndActivated",
    messageParams: { name: newProfile.name },
    data: newProfile
  }
}

export const updateProfileFromForm = async (
  input: {
    id: string
    name: string
    description: string
    scopes: ProfileScopeSelection
  },
  currentState: PersistedCurrentState
): Promise<ProfileOperationResult<ProfileRecord>> => {
  const existing = await loadProfiles()
  const target = existing.find((p) => p.id === input.id)
  if (!target) {
    return {
      success: false,
      message: "Profile not found.",
      messageKey: "profiles.messages.notFound"
    }
  }

  const validation = validateProfileName(input.name, existing, input.id)
  if (!validation.valid) {
    return {
      success: false,
      message: validation.error ?? "Invalid profile name.",
      messageKey: validation.messageKey ?? "profiles.formDialog.invalidName"
    }
  }

  if (!Object.values(input.scopes).some(Boolean)) {
    return {
      success: false,
      message: "Please select at least one scope to include in this profile.",
      messageKey: "profiles.formDialog.selectAtLeastOneScope"
    }
  }

  // Only read instances from storage when newly adding the instances scope
  const needsNewInstanceSnapshot =
    input.scopes.instances && !Array.isArray(target.data.instances)
  const source = await buildSnapshotSource(
    currentState,
    needsNewInstanceSnapshot
  )

  const nextData = buildProfileDataForScopes(input.scopes, source, target.data)
  const updated: ProfileRecord = {
    ...target,
    name: input.name.trim(),
    description: input.description.trim(),
    data: nextData,
    modifiedAt: toIsoNow()
  }

  const saved = await saveProfileRecord(updated)
  if (!saved) {
    return {
      success: false,
      message: "Failed to update profile.",
      messageKey: "profiles.formDialog.updateFailed"
    }
  }

  return {
    success: true,
    message: `Updated profile "${updated.name}".`,
    messageKey: "profiles.messages.updated",
    messageParams: { name: updated.name },
    data: updated
  }
}

export const saveCurrentStateToProfile = async (
  profileId: string,
  currentState: PersistedCurrentState
): Promise<ProfileOperationResult<ProfileRecord>> => {
  const existing = await loadProfiles()
  const target = existing.find((p) => p.id === profileId)
  if (!target) {
    return {
      success: false,
      message: "Profile not found.",
      messageKey: "profiles.messages.notFound"
    }
  }

  const scopes = extractProfileScopeSelection(target.data)
  const source = await buildSnapshotSource(currentState, scopes.instances)
  const nextData = buildProfileDataForScopes(scopes, source)

  const updated: ProfileRecord = {
    ...target,
    data: nextData,
    modifiedAt: toIsoNow()
  }

  const saved = await saveProfileRecord(updated)
  if (!saved) {
    return {
      success: false,
      message: "Failed to update profile snapshot.",
      messageKey: "profiles.messages.snapshotSaveFailed"
    }
  }

  return {
    success: true,
    message: `Saved current workspace to "${updated.name}".`,
    messageKey: "profiles.messages.snapshotSaved",
    messageParams: { name: updated.name },
    data: updated
  }
}

export const applyProfile = async (
  profile: ProfileRecord,
  options: {
    onStateApplied?: (nextState: PersistedCurrentState) => Promise<void> | void
  } = {}
): Promise<ProfileOperationResult<{ appliedScopeLabels: string[] }>> => {
  try {
    const baseState = await getCurrentState()
    const nextState = mergeProfileIntoCurrentState(baseState, profile.data)

    if (hasPersistedCurrentStateScope(profile.data)) {
      if (options.onStateApplied) {
        await options.onStateApplied(nextState)
      } else {
        const saved = await saveCurrentState(nextState)
        if (!saved) {
          return {
            success: false,
            message: "Failed to apply profile state.",
            messageKey: "profiles.messages.applyStateFailed"
          }
        }
      }
    }

    if (Array.isArray(profile.data.blockedDomains)) {
      await applyBlockRules(nextState.blockedDomains)
    }

    if (Array.isArray(profile.data.redirectRules)) {
      await applyRedirectRules(nextState.redirectRules)
    }

    if (Array.isArray(profile.data.instances)) {
      const replaced = await replaceAllInstances(profile.data.instances)
      if (!replaced) {
        return {
          success: false,
          message: "Failed to restore profile instances.",
          messageKey: "profiles.messages.restoreInstancesFailed"
        }
      }
      await reconcileLinkedInstanceAfterBulkReplace()
    }

    if (profile.data.instanceOpenMode) {
      await saveInstanceOpenMode(profile.data.instanceOpenMode)
    } else if (typeof profile.data.instanceAppendMode === "boolean") {
      await saveInstanceOpenMode(
        profile.data.instanceAppendMode ? "append" : "replace"
      )
    }

    // Only mark profile active after every scoped update succeeds
    await saveActiveProfileId(profile.id)

    const appliedScopeLabels = getIncludedProfileScopes(profile.data).map(
      (def) => def.label
    )

    return {
      success: true,
      message: `Activated profile "${profile.name}".`,
      messageKey: "profiles.messages.activated",
      messageParams: { name: profile.name },
      data: { appliedScopeLabels }
    }
  } catch (err) {
    console.error("Failed to apply profile", err)
    return {
      success: false,
      message:
        err instanceof Error ? err.message : "Failed to activate profile.",
      ...(err instanceof LocalizedError
        ? { messageKey: err.messageKey, messageParams: err.messageParams }
        : err instanceof Error
          ? {}
          : { messageKey: "profiles.messages.activateFailed" })
    }
  }
}

export const deleteProfileWithActiveCleanup = async (
  profile: ProfileRecord
): Promise<ProfileOperationResult> => {
  const deleted = await deleteProfileRecord(profile.id)
  if (!deleted) {
    return {
      success: false,
      message: "Failed to delete profile.",
      messageKey: "profiles.messages.deleteFailed"
    }
  }

  const activeId = await getActiveProfileId()
  if (activeId === profile.id) {
    await saveActiveProfileId(null)
  }

  return {
    success: true,
    message: `Deleted profile "${profile.name}".`,
    messageKey: "profiles.messages.deleted",
    messageParams: { name: profile.name }
  }
}

export const exportProfiles = async (): Promise<number> => {
  const all = await loadProfiles()
  if (all.length === 0) {
    return 0
  }
  const payload = JSON.stringify(all, null, 2)
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  downloadTextFile(payload, `heta-profiles-${timestamp}.json`)
  return all.length
}

export const exportSingleProfile = (profile: ProfileRecord): void => {
  const payload = JSON.stringify(profile, null, 2)
  const sanitizedName =
    profile.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-_]+/gi, "-")
      .replace(/^-+|-+$/g, "") || "profile"
  downloadTextFile(payload, `heta-profile-${sanitizedName}.json`)
}

export const importProfilesFromJson = async (
  rawText: string
): Promise<number> => {
  const candidates = parseImportedProfilesJson(rawText)
  const result = await appendImportedProfiles(candidates)
  if (!result.saved) {
    throw new LocalizedError(
      "Failed to save imported profiles.",
      "profiles.messages.importSaveFailed"
    )
  }
  return result.count
}
