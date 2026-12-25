// @vitest-environment happy-dom
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { fakeBrowser } from "wxt/testing/fake-browser"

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
    applyBlockRules: mockApplyBlockRules,
    applyRedirectRules: mockApplyRedirectRules,
    reconcileLinkedInstanceAfterBulkReplace: mockReconcileLinked
  }
})

import {
  createDefaultCurrentState,
  getActiveProfileId,
  STORAGE_KEYS,
  type PersistedCurrentState,
  type ProfileRecord
} from "../../core"
import { ConfirmProvider, ToastProvider } from "../../ui"
import { loadProfiles } from "./profileRepository"
import { ProfilesFeature } from "./ProfilesFeature"

const makeProfile = (overrides: Partial<ProfileRecord> = {}): ProfileRecord => ({
  id: "prof-1",
  name: "Work",
  description: "Work settings",
  data: {
    exportFormat: "<url>",
    blockedDomains: [
      { id: "b1", domain: "ads.example.com", modifiedAt: "2026-01-01" }
    ]
  },
  modifiedAt: "2026-01-02T00:00:00.000Z",
  ...overrides
})

const renderProfiles = (
  currentState: PersistedCurrentState,
  onApplyCurrentState = vi.fn()
) =>
  render(
    <ConfirmProvider>
      <ToastProvider>
        <ProfilesFeature
          currentState={currentState}
          onApplyCurrentState={onApplyCurrentState}
        />
      </ToastProvider>
    </ConfirmProvider>
  )

describe("ProfilesFeature", () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    await fakeBrowser.storage.local.clear()
    await fakeBrowser.storage.local.set({
      [STORAGE_KEYS.INSTANCES_INITIALIZED]: true,
      [STORAGE_KEYS.INSTANCES]: [],
      [STORAGE_KEYS.PROFILES]: [makeProfile()]
    })
  })

  it("creates a profile with selective scopes and updates snapshot with confirmation", async () => {
    const user = userEvent.setup()
    const currentState = createDefaultCurrentState()
    currentState.exportFormat = "<title> | <url>"
    currentState.blockedDomains = [
      { id: "b9", domain: "news.example.com", modifiedAt: "2026-01-05" }
    ]

    renderProfiles(currentState)
    expect(await screen.findByText("Work")).toBeTruthy()

    // Create new profile
    await user.click(screen.getByRole("button", { name: /create/i }))
    await user.type(
      screen.getByPlaceholderText(/work workspace/i),
      "Focus Mode"
    )
    await user.click(screen.getByLabelText("Batch Links"))
    await user.click(screen.getByRole("button", { name: "Create Profile" }))

    await waitFor(async () => {
      const all = await loadProfiles()
      expect(all.some((p) => p.name === "Focus Mode")).toBe(true)
    })

    const created = (await loadProfiles()).find((p) => p.name === "Focus Mode")
    expect(created?.data.batchUrl).toBeUndefined()
    expect(created?.data.exportFormat).toBe("<title> | <url>")

    // Update snapshot on existing "Work" profile
    await user.click(
      screen.getByRole("button", { name: "Save current state to Work" })
    )
    expect(await screen.findByText(/Update profile "Work"\?/i)).toBeTruthy()
    await user.click(screen.getByRole("button", { name: "Save Snapshot" }))

    await waitFor(async () => {
      const updated = (await loadProfiles()).find((p) => p.id === "prof-1")
      expect(updated?.data.exportFormat).toBe("<title> | <url>")
      expect(updated?.data.blockedDomains?.[0]?.domain).toBe("news.example.com")
    })
  })

  it("loads a profile after confirmation, preserves unselected scopes, and syncs DNR", async () => {
    const user = userEvent.setup()
    const currentState = createDefaultCurrentState()
    currentState.batchUrl.urlPattern = "https://keep.me/{id}"
    await fakeBrowser.storage.local.set({
      [STORAGE_KEYS.CURRENT_STATE]: currentState
    })

    const onApply = vi.fn()
    renderProfiles(currentState, onApply)
    expect(await screen.findByText("Work")).toBeTruthy()

    await user.click(screen.getByRole("button", { name: "Load profile Work" }))
    expect(await screen.findByText(/Load profile "Work"\?/i)).toBeTruthy()
    await user.click(screen.getByRole("button", { name: "Load Profile" }))

    await waitFor(() => {
      expect(onApply).toHaveBeenCalledTimes(1)
    })

    const merged = onApply.mock.calls[0]?.[0] as PersistedCurrentState
    expect(merged.batchUrl.urlPattern).toBe("https://keep.me/{id}")
    expect(merged.blockedDomains?.[0]?.domain).toBe("ads.example.com")
    expect(mockApplyBlockRules).toHaveBeenCalledWith(merged.blockedDomains)
    expect(mockApplyRedirectRules).not.toHaveBeenCalled()
  })

  it("edits profile details and scopes, deletes active profile, and opens bottom menu upward with 4+ profiles", async () => {
    const user = userEvent.setup()
    await fakeBrowser.storage.local.set({
      [STORAGE_KEYS.ACTIVE_PROFILE]: "prof-1",
      [STORAGE_KEYS.PROFILES]: [
        makeProfile({ id: "prof-1", name: "Work" }),
        makeProfile({ id: "prof-2", name: "Study", modifiedAt: "2026-01-04T00:00:00.000Z" }),
        makeProfile({ id: "prof-3", name: "Shop", modifiedAt: "2026-01-03T00:00:00.000Z" }),
        makeProfile({ id: "prof-4", name: "Bottom", modifiedAt: "2026-01-01T00:00:00.000Z" })
      ]
    })

    renderProfiles(createDefaultCurrentState())
    expect(await screen.findByText("Bottom")).toBeTruthy()

    // Open menu on bottom card -> should use bottom-full (openUpward)
    await user.click(
      screen.getByRole("button", { name: "More options for Bottom" })
    )
    const editBtn = await screen.findByRole("button", { name: "Edit" })
    const menuEl = editBtn.closest("div")
    expect(menuEl?.className).toContain("bottom-full")

    // Edit "Bottom": uncheck Block Site
    await user.click(editBtn)
    await user.click(screen.getByLabelText("Block Site"))
    await user.click(screen.getByRole("button", { name: "Save Changes" }))

    await waitFor(async () => {
      const updated = (await loadProfiles()).find((p) => p.id === "prof-4")
      expect(updated?.data.blockedDomains).toBeUndefined()
      expect(updated?.data.exportFormat).toBe("<url>")
    })

    // Delete active profile "Work"
    await user.click(
      screen.getByRole("button", { name: "More options for Work" })
    )
    await user.click(await screen.findByRole("button", { name: "Delete" }))
    await user.click(screen.getByRole("button", { name: "Delete Profile" }))

    await waitFor(async () => {
      expect((await loadProfiles()).some((p) => p.id === "prof-1")).toBe(false)
      expect(await getActiveProfileId()).toBeNull()
    })
  })
})
