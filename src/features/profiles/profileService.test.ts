import { beforeEach, describe, expect, it, vi } from "vitest"
import { fakeBrowser } from "wxt/testing/fake-browser"

const mockDownload = vi.hoisted(() => vi.fn())
const mockApplyBlockRules = vi.hoisted(() =>
  vi.fn(async () => ({ success: true, message: "ok" }))
)
const mockApplyRedirectRules = vi.hoisted(() =>
  vi.fn(async () => ({ success: true, message: "ok" }))
)
const mockReconcileLinked = vi.hoisted(() => vi.fn(async () => {}))

vi.mock("../../core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../core")>()
  return {
    ...actual,
    downloadTextFile: mockDownload,
    applyBlockRules: mockApplyBlockRules,
    applyRedirectRules: mockApplyRedirectRules,
    reconcileLinkedInstanceAfterBulkReplace: mockReconcileLinked
  }
})

import {
  createDefaultCurrentState,
  getActiveProfileId,
  getCurrentState,
  getInstanceOpenMode,
  loadInstances,
  saveActiveProfileId,
  saveCurrentState,
  STORAGE_KEYS,
  type InstanceRecord
} from "../../core"
import {
  applyProfile,
  createProfile,
  createProfileFromCurrentState,
  deleteProfileRecord,
  deleteProfileWithActiveCleanup,
  exportProfiles,
  exportSingleProfile,
  importProfilesFromJson,
  loadProfiles,
  saveCurrentStateToProfile,
  saveProfileRecord,
  updateProfileFromForm
} from "./profileService"

const makeInstance = (id: string, name: string): InstanceRecord => ({
  id,
  name,
  color: "#0f766e",
  icon: "grid",
  tabs: [{ title: "Docs", url: "https://docs.example.com", groupId: null }],
  createdAt: "2026-01-01T00:00:00.000Z",
  modifiedAt: "2026-01-01T00:00:00.000Z",
  lastSavedAt: "2026-01-01T00:00:00.000Z",
  lastOpenedAt: null
})

describe("profileService", () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    await fakeBrowser.storage.local.clear()
    await fakeBrowser.storage.local.set({
      [STORAGE_KEYS.INSTANCES_INITIALIZED]: true,
      [STORAGE_KEYS.INSTANCES]: [makeInstance("inst-1", "Current Inst")],
      [STORAGE_KEYS.INSTANCE_OPEN_MODE]: "append"
    })
  })

  it("saves, updates, deletes, and exports profiles with sanitized filenames", async () => {
    expect(await exportProfiles()).toBe(0)
    expect(mockDownload).not.toHaveBeenCalled()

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

  it("imports valid single/array profiles, deduplicates names/IDs, and rejects invalid payloads", async () => {
    const seed = createProfile("Work", "", createDefaultCurrentState())
    await saveProfileRecord(seed)

    const importedSingle = await importProfilesFromJson(
      JSON.stringify({
        id: seed.id,
        name: "Work",
        data: createDefaultCurrentState()
      })
    )
    expect(importedSingle).toBe(1)

    const importedArray = await importProfilesFromJson(
      JSON.stringify([
        { name: "work", data: { exportFormat: "<url>" } },
        { name: "Home", data: { blockedDomains: [] } }
      ])
    )
    expect(importedArray).toBe(2)

    const all = await loadProfiles()
    expect(all).toHaveLength(4)
    expect(all.map((p) => p.name)).toEqual([
      "Work",
      "Work (1)",
      "work (2)",
      "Home"
    ])
    expect(new Set(all.map((p) => p.id)).size).toBe(4)

    await expect(importProfilesFromJson("{broken json")).rejects.toThrow()
    await expect(importProfilesFromJson("[]")).rejects.toThrow()
    await expect(importProfilesFromJson("{}")).rejects.toThrow()
  })

  it("applies selective scopes without wiping unselected scopes, syncs DNR only for included scopes, and never leaks instances into CURRENT_STATE", async () => {
    const baseState = createDefaultCurrentState()
    baseState.exportFormat = "<title>"
    baseState.redirectRules = [
      {
        id: "r1",
        fromUrl: "old.com",
        toUrl: "https://new.com",
        modifiedAt: "2026-01-01"
      }
    ]
    await saveCurrentState(baseState)

    const blockOnlyProfile = createProfile("Focus", "", {
      blockedDomains: [
        { id: "b1", domain: "social.example.com", modifiedAt: "2026-01-01" }
      ]
    })
    await saveProfileRecord(blockOnlyProfile)

    const res = await applyProfile(blockOnlyProfile)
    expect(res.success).toBe(true)

    const afterState = await getCurrentState()
    expect(afterState.exportFormat).toBe("<title>")
    expect(afterState.redirectRules).toHaveLength(1)
    expect(afterState.blockedDomains).toHaveLength(1)
    expect(mockApplyBlockRules).toHaveBeenCalledWith(afterState.blockedDomains)
    expect(mockApplyRedirectRules).not.toHaveBeenCalled()
    expect(mockReconcileLinked).not.toHaveBeenCalled()
    expect(await getActiveProfileId()).toBe(blockOnlyProfile.id)

    // Now test full load with instances + DNR
    const fullProfile = createProfile("Full", "", {
      blockedDomains: [],
      redirectRules: [
        {
          id: "r2",
          fromUrl: "a.com",
          toUrl: "https://b.com",
          modifiedAt: "2026-01-02"
        }
      ],
      instances: [makeInstance("inst-2", "Loaded Inst")],
      instanceOpenMode: "new-window"
    })
    await saveProfileRecord(fullProfile)

    vi.clearAllMocks()
    const fullRes = await applyProfile(fullProfile)
    expect(fullRes.success).toBe(true)

    expect(mockApplyBlockRules).toHaveBeenCalledWith([])
    expect(mockApplyRedirectRules).toHaveBeenCalledWith(
      fullProfile.data.redirectRules
    )
    expect(mockReconcileLinked).toHaveBeenCalledTimes(1)
    expect(await getInstanceOpenMode()).toBe("new-window")
    expect((await loadInstances()).map((i) => i.name)).toEqual(["Loaded Inst"])

    const rawStoredCurrentState = await fakeBrowser.storage.local.get(
      STORAGE_KEYS.CURRENT_STATE
    )
    const persisted = rawStoredCurrentState[STORAGE_KEYS.CURRENT_STATE] as Record<
      string,
      unknown
    >
    expect("instances" in persisted).toBe(false)
    expect("instanceOpenMode" in persisted).toBe(false)
  })

  it("keeps activeProfileId unchanged if applyProfile fails mid-way", async () => {
    await saveActiveProfileId("existing-active")
    const failingProfile = createProfile("Fail", "", {
      exportFormat: "<url>"
    })

    const res = await applyProfile(failingProfile, {
      onStateApplied: async () => {
        throw new Error("boom")
      }
    })

    expect(res.success).toBe(false)
    expect(await getActiveProfileId()).toBe("existing-active")
  })

  it("edits scopes accurately (keep existing, remove unchecked, capture newly checked) and updates snapshot for included scopes only", async () => {
    const initialState = createDefaultCurrentState()
    initialState.exportFormat = "<url>"
    initialState.blockedDomains = [
      { id: "b1", domain: "initial.com", modifiedAt: "2026-01-01" }
    ]

    const created = await createProfileFromCurrentState(
      {
        name: "My Setup",
        description: "",
        scopes: {
          batchUrl: false,
          extractor: true,
          blockSite: true,
          redirect: false,
          instances: false
        }
      },
      initialState
    )
    expect(created.success).toBe(true)
    const profileId = created.data!.id

    // Change workspace state
    const changedState = createDefaultCurrentState()
    changedState.exportFormat = "<title> - <url>"
    changedState.blockedDomains = [
      { id: "b2", domain: "changed.com", modifiedAt: "2026-01-02" }
    ]
    changedState.redirectRules = [
      {
        id: "r1",
        fromUrl: "x.com",
        toUrl: "https://y.com",
        modifiedAt: "2026-01-02"
      }
    ]

    // Edit: keep extractor (must stay "<url>"), uncheck blockSite (removed), check redirect (captured from changedState)
    const edited = await updateProfileFromForm(
      {
        id: profileId,
        name: "My Setup v2",
        description: "updated",
        scopes: {
          batchUrl: false,
          extractor: true,
          blockSite: false,
          redirect: true,
          instances: false
        }
      },
      changedState
    )
    expect(edited.success).toBe(true)
    expect(edited.data?.data.exportFormat).toBe("<url>")
    expect(edited.data?.data.blockedDomains).toBeUndefined()
    expect(edited.data?.data.redirectRules).toEqual(changedState.redirectRules)

    // Save snapshot: only re-captures included scopes (extractor + redirect)
    const snapshotState = createDefaultCurrentState()
    snapshotState.exportFormat = "<title>"
    snapshotState.blockedDomains = [
      { id: "b3", domain: "should-not-capture.com", modifiedAt: "2026-01-03" }
    ]
    snapshotState.redirectRules = []

    const snapped = await saveCurrentStateToProfile(profileId, snapshotState)
    expect(snapped.success).toBe(true)
    expect(snapped.data?.data.exportFormat).toBe("<title>")
    expect(snapped.data?.data.redirectRules).toEqual([])
    expect(snapped.data?.data.blockedDomains).toBeUndefined()

    // Delete active profile clears activeProfileId
    const deleted = await deleteProfileWithActiveCleanup(snapped.data!)
    expect(deleted.success).toBe(true)
    expect(await getActiveProfileId()).toBeNull()
  })
})
