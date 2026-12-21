import { beforeEach, describe, expect, it, vi } from "vitest"

import { createMockActionApi, createMockDnrApi } from "../../test/chromeMocks"
import { saveFreezeTabState } from "../storage/stateStore"
import {
  listFreezeEntries,
  openProtectedTabWithResult,
  protectCurrentTabWithResult,
  reconcileFreezeState,
  unprotectAllTabs,
  unprotectTab
} from "./freezeOperations"
import {
  clearTabGesture,
  getTabGesture,
  getTabInitializing,
  markRuleSuspended,
  markTabInitializing,
  recordTabGesture,
  resetFallbackFreezeSessionState
} from "./freezeSessionState"

describe("freezeOperations", () => {
  beforeEach(() => {
    resetFallbackFreezeSessionState()
  })

  it("does not persist state or badge when DNR rule application fails", async () => {
    const mockAction = createMockActionApi()
    const failingUpdateSessionRules = vi.fn(async () => {
      throw new Error("DNR failure")
    })

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: {
        updateSessionRules: failingUpdateSessionRules
      },
      action: mockAction.api,
      tabs: { sendMessage: vi.fn(async () => ({})) }
    })

    const res = await protectCurrentTabWithResult(
      15,
      "https://example.com/",
      "Example",
      "freeze"
    )
    expect(res.success).toBe(false)
    expect(await listFreezeEntries()).toHaveLength(0)
    expect(mockAction.badges.get(15)).toBeUndefined()
  })

  it("marks newly opened protected tabs as initializing with allowSameDomain DNR rule", async () => {
    const mockDnr = createMockDnrApi()
    const mockAction = createMockActionApi()
    const create = vi.fn(async ({ url }: { url: string }) => ({
      id: 88,
      title: "",
      url
    }))
    const sendMessage = vi.fn(async () => ({ success: true }))

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: { create, sendMessage }
    })

    const res = await openProtectedTabWithResult("google.com", "freeze", {
      active: false
    })
    expect(res.success).toBe(true)
    expect(create).toHaveBeenCalledWith({
      url: "https://google.com/",
      active: false
    })
    expect(await getTabInitializing(88)).toMatchObject({
      targetUrl: "https://google.com/"
    })
    // Initial rule uses excludedRequestDomains so google.com -> www.google.com does not loop
    expect(
      mockDnr.getSessionRulesSnapshot()[0]?.condition.excludedRequestDomains
    ).toEqual(["google.com"])
  })

  it("serializes concurrent unprotectTab calls without losing updates", async () => {
    const mockDnr = createMockDnrApi()
    const mockAction = createMockActionApi()

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: { sendMessage: vi.fn(async () => ({})) }
    })

    await protectCurrentTabWithResult(1, "https://one.com/", "One", "freeze")
    await protectCurrentTabWithResult(2, "https://two.com/", "Two", "freeze")
    await protectCurrentTabWithResult(3, "https://three.com/", "Three", "freeze")

    await Promise.all([unprotectTab(1), unprotectTab(3)])

    const remaining = await listFreezeEntries()
    expect(remaining.map((e) => e.tabId)).toEqual([2])
  })

  it("reconciles stale tabs, orphan DNR rules, and missing rules for surviving tabs", async () => {
    const mockDnr = createMockDnrApi(
      [],
      [
        {
          id: 39998,
          action: {
            type: "redirect" as chrome.declarativeNetRequest.RuleActionType,
            redirect: { url: "https://orphan.com/" }
          },
          condition: { urlFilter: "|http" }
        }
      ]
    )
    const mockAction = createMockActionApi()

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: {
        query: vi.fn(async () => [
          { id: 10, url: "https://alive.com/", active: true }
        ])
      }
    })

    await saveFreezeTabState({
      "10": {
        tabId: 10,
        lockedUrl: "https://alive.com/",
        title: "Alive",
        mode: "freeze",
        ruleId: 30020,
        allowRuleId: 30021,
        createdAt: "2026-01-01T00:00:00.000Z"
      },
      "20": {
        tabId: 20,
        lockedUrl: "https://dead.com/",
        title: "Dead",
        mode: "anti-redirect",
        ruleId: 30040,
        allowRuleId: 30041,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    })

    const summary = await reconcileFreezeState()
    expect(summary).toEqual({ prunedCount: 1, restoredCount: 1 })
    expect((await listFreezeEntries()).map((e) => e.tabId)).toEqual([10])

    const ruleIds = mockDnr.getSessionRulesSnapshot().map((r) => r.id).sort()
    expect(ruleIds).toEqual([30020, 30021])
  })

  it("skips re-applying DNR rules for initializing or suspended tabs during reconciliation", async () => {
    const mockDnr = createMockDnrApi(
      [],
      [
        {
          id: 30060,
          action: {
            type: "redirect" as chrome.declarativeNetRequest.RuleActionType,
            redirect: { url: "https://google.com/" }
          },
          condition: {
            urlFilter: "|http",
            excludedRequestDomains: ["google.com"]
          }
        }
      ]
    )
    const mockAction = createMockActionApi()

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: {
        query: vi.fn(async () => [
          { id: 30, url: "https://www.google.com/", active: true },
          { id: 31, url: "https://news.example.com/", active: false }
        ])
      }
    })

    await saveFreezeTabState({
      "30": {
        tabId: 30,
        lockedUrl: "https://google.com/",
        title: "Google",
        mode: "freeze",
        ruleId: 30060,
        allowRuleId: 30061,
        createdAt: "2026-01-01T00:00:00.000Z"
      },
      "31": {
        tabId: 31,
        lockedUrl: "https://news.example.com/",
        title: "News",
        mode: "anti-redirect",
        ruleId: 30062,
        allowRuleId: 30063,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    })

    await markTabInitializing(30, "https://google.com/")
    await markRuleSuspended(31)

    const summary = await reconcileFreezeState()
    expect(summary).toEqual({ prunedCount: 0, restoredCount: 0 })
    // Initializing tab keeps its single allowSameDomain rule; suspended tab stays suspended
    expect(mockDnr.getSessionRulesSnapshot().map((r) => r.id)).toEqual([30060])
  })

  it("serializes concurrent session state updates without losing sibling tab keys", async () => {
    await Promise.all([
      recordTabGesture(101, 1000),
      recordTabGesture(102, 2000),
      recordTabGesture(103, 3000)
    ])
    await Promise.all([clearTabGesture(101), clearTabGesture(103)])

    expect(await getTabGesture(101)).toBe(0)
    expect(await getTabGesture(102)).toBe(2000)
    expect(await getTabGesture(103)).toBe(0)
  })

  it("unlocks all tabs and clears the freeze DNR partition", async () => {
    const mockDnr = createMockDnrApi()
    const mockAction = createMockActionApi()

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: { sendMessage: vi.fn(async () => ({})) }
    })

    await protectCurrentTabWithResult(1, "https://one.com/", "One", "freeze")
    await protectCurrentTabWithResult(
      2,
      "https://two.com/",
      "Two",
      "anti-redirect"
    )

    const res = await unprotectAllTabs()
    expect(res.success).toBe(true)
    expect(res.data?.count).toBe(2)
    expect(await listFreezeEntries()).toHaveLength(0)
    expect(mockDnr.getSessionRulesSnapshot()).toHaveLength(0)
  })
})
