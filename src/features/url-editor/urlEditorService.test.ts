import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  applyUrlToActiveTab,
  buildUrlFromParts,
  loadActiveTabUrl,
  loadPinnedState,
  parseUrlParts,
  parseUrlSafe,
  savePinnedState
} from "./urlEditorService"

vi.mock("../../core", () => {
  let pinned = true
  return {
    getActiveTab: vi.fn(async () => ({
      id: 1,
      url: "https://www.google.com:443/search?q=anime&oq=anime#heading",
      title: "Google"
    })),
    updateActiveTabUrl: vi.fn(async (url: string) => Boolean(url)),
    getUrlEditorPinned: vi.fn(async () => pinned),
    saveUrlEditorPinned: vi.fn(async (val: boolean) => {
      pinned = val
      return true
    })
  }
})

describe("urlEditorService", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("safely parses valid and invalid URLs", () => {
    expect(parseUrlSafe("https://example.com/test")).not.toBeNull()
    expect(parseUrlSafe("not-a-valid-url")).toBeNull()
  })

  it("decomposes a full URL into correct components", () => {
    const raw = "https://example.com:8080/api/v1/users?role=admin&active=true#section"
    const parts = parseUrlParts(raw)

    expect(parts).toEqual({
      scheme: "https",
      host: "example.com",
      port: "8080",
      path: "/api/v1/users",
      queryParams: [
        { key: "role", value: "admin" },
        { key: "active", value: "true" }
      ],
      fragment: "section"
    })
  })

  it("returns null when parsing parts of an invalid URL", () => {
    expect(parseUrlParts("invalid-url")).toBeNull()
  })

  it("reconstructs URL from parsed parts accurately", () => {
    const built = buildUrlFromParts({
      scheme: "http",
      host: "localhost",
      port: "3000",
      path: "dashboard",
      queryParams: [
        { key: "tab", value: "overview" },
        { key: "dark", value: "1" }
      ],
      fragment: "stats"
    })

    expect(built).toBe("http://localhost:3000/dashboard?tab=overview&dark=1#stats")
  })

  it("handles empty query params and fragments gracefully", () => {
    const built = buildUrlFromParts({
      scheme: "https",
      host: "github.com",
      port: "",
      path: "/user/repo",
      queryParams: [],
      fragment: ""
    })

    expect(built).toBe("https://github.com/user/repo")
  })

  it("interacts with core browser and storage adapters", async () => {
    const url = await loadActiveTabUrl()
    expect(url).toContain("google.com")

    const success = await applyUrlToActiveTab("https://bing.com")
    expect(success).toBe(true)

    expect(await loadPinnedState()).toBe(true)
    await savePinnedState(false)
    expect(await loadPinnedState()).toBe(false)
  })
})
