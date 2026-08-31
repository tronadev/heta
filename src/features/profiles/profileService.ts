import {
  createId,
  downloadTextFile,
  getProfiles,
  saveProfiles,
  toIsoNow,
  type ProfileData,
  type ProfileRecord
} from "../../core"

export const validateProfileName = (
  name: string,
  existing: ProfileRecord[],
  excludeId: string | null = null
): { valid: boolean; error?: string } => {
  const trimmed = name.trim()
  if (!trimmed) {
    return { valid: false, error: "Profile name is required." }
  }

  if (trimmed.length < 2) {
    return { valid: false, error: "Profile name must be at least 2 characters." }
  }

  const duplicate = existing.some(
    (profile) =>
      profile.id !== excludeId && profile.name.toLowerCase() === trimmed.toLowerCase()
  )

  if (duplicate) {
    return { valid: false, error: "Profile name already exists." }
  }

  return { valid: true }
}

export const loadProfiles = async (): Promise<ProfileRecord[]> => {
  const profiles = await getProfiles()
  return profiles
    .filter((item) => typeof item === "object" && item !== null)
    .map((item) => ({
      id: item.id,
      name: item.name,
      description: item.description ?? "",
      data: item.data,
      modifiedAt: item.modifiedAt
    }))
}

export const saveProfileRecord = async (profile: ProfileRecord): Promise<boolean> => {
  const all = await loadProfiles()
  const index = all.findIndex((entry) => entry.id === profile.id)

  if (index >= 0) {
    all[index] = profile
  } else {
    all.push(profile)
  }

  return saveProfiles(all)
}

export const deleteProfileRecord = async (profileId: string): Promise<boolean> => {
  const all = await loadProfiles()
  return saveProfiles(all.filter((profile) => profile.id !== profileId))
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

export const exportProfiles = async (): Promise<number> => {
  const all = await loadProfiles()
  const payload = JSON.stringify(all, null, 2)
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-")
  downloadTextFile(payload, `heta-profiles-${timestamp}.json`)
  return all.length
}

export const exportSingleProfile = (profile: ProfileRecord): void => {
  const payload = JSON.stringify(profile, null, 2)
  const sanitizedName = profile.name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-_]+/gi, "-")
    .replace(/^-+|-+$/g, "") || "profile"
  downloadTextFile(payload, `heta-profile-${sanitizedName}.json`)
}

const ensureUniqueName = (desiredName: string, existingNames: Set<string>): string => {
  const base = desiredName.trim() || "Imported profile"
  let candidate = base
  let suffix = 1

  while (existingNames.has(candidate.toLowerCase())) {
    candidate = `${base} (${suffix})`
    suffix += 1
  }

  return candidate
}

export const importProfilesFromJson = async (rawText: string): Promise<number> => {
  const parsed = JSON.parse(rawText) as unknown
  const incoming = Array.isArray(parsed) ? parsed : [parsed]

  const existing = await loadProfiles()
  const existingNames = new Set(existing.map((profile) => profile.name.toLowerCase()))
  const existingIds = new Set(existing.map((profile) => profile.id))

  let importedCount = 0

  incoming.forEach((item) => {
    if (typeof item !== "object" || item === null) {
      return
    }

    const candidate = item as Partial<ProfileRecord>
    const resolvedName = ensureUniqueName(candidate.name ?? "Imported profile", existingNames)
    const resolvedId =
      candidate.id && !existingIds.has(candidate.id) ? candidate.id : createId()

    const normalized: ProfileRecord = {
      id: resolvedId,
      name: resolvedName,
      description: candidate.description ?? "",
      modifiedAt: candidate.modifiedAt ?? toIsoNow(),
      data: (candidate.data as ProfileData) ?? ({
        batchUrl: {
          urlPattern: "",
          startId: "",
          endId: "",
          generatedUrls: [],
          batchSize: 8,
          currentOpenIndex: 0,
          expanded: true
        },
        exportFormat: "<url>",
        blockedDomains: [],
        redirectRules: []
      } as ProfileData)
    }

    existing.push(normalized)
    existingNames.add(resolvedName.toLowerCase())
    existingIds.add(resolvedId)
    importedCount += 1
  })

  await saveProfiles(existing)
  return importedCount
}
