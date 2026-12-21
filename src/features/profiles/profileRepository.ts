import {
  createId,
  getProfiles,
  saveProfiles,
  type ProfileRecord
} from "../../core"
import {
  ensureUniqueName,
  normalizeProfileRecord,
  type ImportedProfileCandidate
} from "./profileDomain"

// Serialize read-modify-write mutations within the current JS context
// to avoid lost updates from overlapping async operations.
let mutationQueue: Promise<unknown> = Promise.resolve()

export const mutateProfiles = <T>(
  mutator: (
    current: ProfileRecord[]
  ) =>
    | Promise<{ next: ProfileRecord[]; save: boolean; result: T }>
    | { next: ProfileRecord[]; save: boolean; result: T }
): Promise<T> => {
  const run = async (): Promise<T> => {
    const current = await loadProfiles()
    const { next, save, result } = await mutator(current)
    if (save) {
      const saved = await saveProfiles(next)
      if (!saved) {
        throw new Error("Failed to save profiles to storage.")
      }
    }
    return result
  }

  const nextPromise = mutationQueue.then(run, run)
  mutationQueue = nextPromise.catch(() => {})
  return nextPromise
}

export const loadProfiles = async (): Promise<ProfileRecord[]> => {
  const profiles = await getProfiles()
  return profiles
    .map(normalizeProfileRecord)
    .filter((item): item is ProfileRecord => item !== null)
}

export const saveProfileRecord = async (
  profile: ProfileRecord
): Promise<boolean> => {
  let saved = false
  await mutateProfiles(async (all) => {
    const index = all.findIndex((entry) => entry.id === profile.id)
    if (index >= 0) {
      all[index] = profile
    } else {
      all.push(profile)
    }
    saved = await saveProfiles(all)
    return { next: all, save: false, result: saved }
  })
  return saved
}

export const deleteProfileRecord = async (
  profileId: string
): Promise<boolean> => {
  let saved = false
  await mutateProfiles(async (all) => {
    const next = all.filter((profile) => profile.id !== profileId)
    saved = await saveProfiles(next)
    return { next, save: false, result: saved }
  })
  return saved
}

export const appendImportedProfiles = async (
  candidates: ImportedProfileCandidate[]
): Promise<{ saved: boolean; count: number }> => {
  let saved = false
  let count = 0

  await mutateProfiles(async (existing) => {
    const existingNames = new Set(
      existing.map((profile) => profile.name.toLowerCase())
    )
    const existingIds = new Set(existing.map((profile) => profile.id))

    for (const candidate of candidates) {
      const resolvedName = ensureUniqueName(candidate.name, existingNames)
      const resolvedId =
        candidate.id && !existingIds.has(candidate.id)
          ? candidate.id
          : createId()

      existing.push({
        id: resolvedId,
        name: resolvedName,
        description: candidate.description,
        modifiedAt: candidate.modifiedAt,
        data: candidate.data
      })

      existingNames.add(resolvedName.toLowerCase())
      existingIds.add(resolvedId)
      count += 1
    }

    saved = await saveProfiles(existing)
    return { next: existing, save: false, result: { saved, count } }
  })

  return { saved, count }
}
