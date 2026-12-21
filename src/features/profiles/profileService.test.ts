import { beforeEach, describe, expect, it, vi } from "vitest"

const mockDownload = vi.hoisted(() => vi.fn())

vi.mock("../../core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../core")>()
  return {
    ...actual,
    downloadTextFile: mockDownload
  }
})

import { createDefaultCurrentState } from "../../core"
import {
  createProfile,
  deleteProfileRecord,
  exportProfiles,
  exportSingleProfile,
  importProfilesFromJson,
  loadProfiles,
  saveProfileRecord,
  validateProfileName
} from "./profileService"

describe("profileService", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("validates profile name length and case-insensitive uniqueness", () => {
    const existing = [
      createProfile("Work", "Work profile", createDefaultCurrentState())
    ]

    expect(validateProfileName("", existing).valid).toBe(false)
    expect(validateProfileName("W", existing).valid).toBe(false)
    expect(validateProfileName("work", existing).valid).toBe(false)
    expect(validateProfileName("work", existing, existing[0]?.id).valid).toBe(
      true
    )
    expect(validateProfileName("Personal", existing).valid).toBe(true)
  })

  it("saves, updates, deletes, and exports profiles with sanitized filenames", async () => {
    const p1 = createProfile("Work / Dev!", "desc", createDefaultCurrentState())
    await saveProfileRecord(p1)

    let all = await loadProfiles()
    expect(all).toHaveLength(1)

    await saveProfileRecord({ ...p1, description: "updated" })
    all = await loadProfiles()
    expect(all[0]?.description).toBe("updated")

    exportSingleProfile(p1)
    expect(mockDownload).toHaveBeenCalledWith(
      expect.stringContaining('"Work / Dev!"'),
      "heta-profile-work-dev.json"
    )

    const exportedCount = await exportProfiles()
    expect(exportedCount).toBe(1)
    expect(mockDownload).toHaveBeenLastCalledWith(
      expect.any(String),
      expect.stringMatching(/^heta-profiles-.*\.json$/)
    )

    await deleteProfileRecord(p1.id)
    expect(await loadProfiles()).toEqual([])
  })

  it("imports single or array profiles JSON, deduplicates names and IDs, and rejects invalid JSON", async () => {
    const seed = createProfile("Work", "", createDefaultCurrentState())
    await saveProfileRecord(seed)

    const importedSingle = await importProfilesFromJson(
      JSON.stringify({ id: seed.id, name: "Work", data: createDefaultCurrentState() })
    )
    expect(importedSingle).toBe(1)

    const importedArray = await importProfilesFromJson(
      JSON.stringify([{ name: "work" }, { name: "Home" }])
    )
    expect(importedArray).toBe(2)

    const all = await loadProfiles()
    expect(all).toHaveLength(4)
    expect(all.map((p) => p.name)).toEqual(["Work", "Work (1)", "work (2)", "Home"])
    expect(new Set(all.map((p) => p.id)).size).toBe(4)

    await expect(importProfilesFromJson("{broken json")).rejects.toThrow()
  })
})
