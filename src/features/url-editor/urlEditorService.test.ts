import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  applyUrlToActiveTab,
  copyUrlToClipboard,
  loadActiveTabUrl,
  loadPinnedState,
  savePinnedState
} from "./urlEditorService"

const mocks = vi.hoisted(() => ({
  pinned: true,
  activeTab: {
    id: 1,
    url: "https://www.google.com:443/search?q=anime&oq=anime#heading",
    title: "Google"
  } as { id?: number; url?: string; title?: string } | null,
  freezeEntry: null as { tabId: number; lockedUrl: string; mode: string } | null,
  updateTabUrl: vi.fn(async (_tabId: number, _url: string) => true),
  updateProtectedTabUrlWithResult: vi.fn(async () => ({
    success: true,
    data: { tabId: 1, lockedUrl: "https://example.com" }
  }))
}))

vi.mock("../../core", () => ({
  getActiveTab: vi.fn(async () => mocks.activeTab),
  getFreezeEntryById: vi.fn(async () => mocks.freezeEntry),
  updateTabUrl: mocks.updateTabUrl,
  updateProtectedTabUrlWithResult: mocks.updateProtectedTabUrlWithResult,
  getUrlEditorPinned: vi.fn(async () => mocks.pinned),
  saveUrlEditorPinned: vi.fn(async (val: boolean) => {
    mocks.pinned = val
    return true
  })
}))

describe("urlEditorService", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.pinned = true
    mocks.activeTab = {
      id: 1,
      url: "https://www.google.com:443/search?q=anime&oq=anime#heading",
      title: "Google"
    }
    mocks.freezeEntry = null
    mocks.updateTabUrl.mockResolvedValue(true)
    mocks.updateProtectedTabUrlWithResult.mockResolvedValue({
      success: true,
      data: { tabId: 1, lockedUrl: "https://example.com" }
    })
  })

  it("loads active tab URL and persists pinned state", async () => {
    expect(await loadActiveTabUrl()).toContain("google.com")
    expect(await loadPinnedState()).toBe(true)
    await savePinnedState(false)
    expect(await loadPinnedState()).toBe(false)
  })

  it("applies a valid URL to a normal active tab", async () => {
    const result = await applyUrlToActiveTab("https://bing.com/search?q=test")
    expect(result).toEqual({
      success: true,
      message: "Applied to active tab.",
      messageKey: "urlEditor.messages.applied"
    })
    expect(mocks.updateTabUrl).toHaveBeenCalledWith(
      1,
      "https://bing.com/search?q=test"
    )
    expect(mocks.updateProtectedTabUrlWithResult).not.toHaveBeenCalled()
  })

  it("blocks dangerous schemes and invalid URLs", async () => {
    const blocked = await applyUrlToActiveTab("javascript:alert(1)")
    expect(blocked.success).toBe(false)
    expect(blocked.message).toContain("blocked")
    expect(blocked.messageKey).toBe("urlEditor.validation.blockedScheme")
    expect(blocked.messageParams).toEqual({ scheme: "javascript" })

    const invalid = await applyUrlToActiveTab("not a url")
    expect(invalid.success).toBe(false)
    expect(mocks.updateTabUrl).not.toHaveBeenCalled()
  })

  it("coordinates with Freeze controller when active tab is protected", async () => {
    mocks.freezeEntry = {
      tabId: 1,
      lockedUrl: "https://example.com",
      mode: "freeze"
    }

    const result = await applyUrlToActiveTab("https://example.org/next")
    expect(result).toEqual({
      success: true,
      message: "Applied and updated Freeze protection URL.",
      messageKey: "urlEditor.messages.appliedAndUpdatedFreeze",
      updatedFreeze: true
    })
    expect(mocks.updateProtectedTabUrlWithResult).toHaveBeenCalledWith(
      1,
      "https://example.org/next",
      { navigate: true }
    )
    expect(mocks.updateTabUrl).not.toHaveBeenCalled()
  })

  it("rejects non-HTTP navigation when active tab is protected by Freeze", async () => {
    mocks.freezeEntry = {
      tabId: 1,
      lockedUrl: "https://example.com",
      mode: "freeze"
    }

    const result = await applyUrlToActiveTab("file:///tmp/index.html")
    expect(result.success).toBe(false)
    expect(result.message).toContain("Unlock Freeze")
    expect(mocks.updateProtectedTabUrlWithResult).not.toHaveBeenCalled()
  })

  it("returns false when updating fails or no active tab exists", async () => {
    mocks.activeTab = null
    expect((await applyUrlToActiveTab("https://example.com")).success).toBe(
      false
    )

    mocks.activeTab = { id: 2, url: "https://example.com" }
    mocks.updateTabUrl.mockResolvedValue(false)
    expect((await applyUrlToActiveTab("https://example.com")).success).toBe(
      false
    )
  })

  it("copies preview URL through clipboard adapter", async () => {
    const writeText = vi.fn(async () => {})
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true
    })

    expect(await copyUrlToClipboard("https://example.com")).toBe(true)
    expect(writeText).toHaveBeenCalledWith("https://example.com")
    expect(await copyUrlToClipboard("   ")).toBe(false)
  })
})
