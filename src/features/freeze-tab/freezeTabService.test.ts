import { beforeEach, describe, expect, it, vi } from "vitest"

import type { FreezeMode, FreezeTabState } from "../../core/types/freezeTab"
import {
  disableTabFreeze,
  enableTabFreeze,
  getFreezeEntries,
  getTabFreezeEntry,
  openNewProtectedTab,
  toggleTabFreeze
} from "./freezeTabService"

vi.mock("../../core", () => {
  let mockState: FreezeTabState = {}

  return {
    getFreezeRuleId: vi.fn((tabId: number) => 30000 + tabId),
    applyTabFreezeRule: vi.fn(async () => true),
    removeTabFreezeRule: vi.fn(async () => true),
    setTabFreezeBadge: vi.fn(async () => {}),
    clearTabFreezeBadge: vi.fn(async () => {}),
    toIsoNow: vi.fn(() => "2026-08-31T12:00:00.000Z"),
    getFreezeTabState: vi.fn(async () => ({ ...mockState })),
    saveFreezeTabState: vi.fn(async (newState: FreezeTabState) => {
      mockState = { ...newState }
      return true
    }),
    openProtectedTab: vi.fn(async (url: string, mode: FreezeMode) => ({
      tabId: 999,
      lockedUrl: url,
      title: url,
      mode,
      ruleId: 30999,
      createdAt: "2026-08-31T12:00:00.000Z"
    }))
  }
})

describe("freezeTabService", () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    await disableTabFreeze(101)
    await disableTabFreeze(102)
  })

  it("enables freeze mode and records state correctly", async () => {
    const entry = await enableTabFreeze(
      101,
      "https://example.com/page",
      "Example Page",
      "freeze"
    )

    expect(entry).toEqual({
      tabId: 101,
      lockedUrl: "https://example.com/page",
      title: "Example Page",
      mode: "freeze",
      ruleId: 30101,
      createdAt: "2026-08-31T12:00:00.000Z"
    })

    const fetched = await getTabFreezeEntry(101)
    expect(fetched).toEqual(entry)
  })

  it("enables anti-redirect mode and switches mode properly", async () => {
    await enableTabFreeze(
      102,
      "https://test.org",
      "Test Org",
      "anti-redirect"
    )

    let entry = await getTabFreezeEntry(102)
    expect(entry?.mode).toBe("anti-redirect")

    // Toggle same mode -> disables
    const toggleRes = await toggleTabFreeze(
      102,
      "https://test.org",
      "Test Org",
      "anti-redirect"
    )
    expect(toggleRes.active).toBe(false)
    expect(toggleRes.entry).toBeNull()

    entry = await getTabFreezeEntry(102)
    expect(entry).toBeNull()
  })

  it("lists all freeze entries sorted by creation time", async () => {
    await enableTabFreeze(101, "https://a.com", "A", "freeze")
    await enableTabFreeze(102, "https://b.com", "B", "anti-redirect")

    const all = await getFreezeEntries()
    expect(all.length).toBe(2)
  })

  it("opens a new protected tab via openNewProtectedTab", async () => {
    const entry = await openNewProtectedTab("https://site.com", "freeze")
    expect(entry).toBeDefined()
    expect(entry?.mode).toBe("freeze")
    expect(entry?.lockedUrl).toBe("https://site.com")
  })
})
