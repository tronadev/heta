import { beforeEach, describe, expect, it, vi } from "vitest"

import { createMockActionApi, createMockDnrApi } from "../../test/chromeMocks"
import { saveFreezeTabState } from "../storage/stateStore"
import {
  listFreezeEntries,
  openProtectedTabWithResult,
  protectCurrentTabWithResult,
  reconcileFreezeState,
  unprotectAllTabs,
  unprotectTab,
  updateProtectedTabUrlWithResult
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

  it("uses two-phase tab creation (about:blank -> DNR/badge/initializing -> navigate)", async () => {
    const events: string[] = []
    const mockDnr = createMockDnrApi()
    const origUpdateSessionRules = mockDnr.api.updateSessionRules
    mockDnr.api.updateSessionRules = vi.fn(async (opts) => {
      events.push("dnr")
      return origUpdateSessionRules(opts)
    })

    const mockAction = createMockActionApi()
    const origSetBadgeText = mockAction.api.setBadgeText
    mockAction.api.setBadgeText = vi.fn(async (details) => {
      events.push("badge")
      return origSetBadgeText(details)
    })

    const create = vi.fn(async ({ url }: { url: string }) => {
      events.push(`create:${url}`)
      return { id: 88, title: "", url }
    })
    const update = vi.fn(
      async (tabId: number, props: { url?: string; active?: boolean }) => {
        events.push(`update:${tabId}:${props.url}`)
        return { id: tabId, url: props.url }
      }
    )
    const remove = vi.fn(async () => {})
    const sendMessage = vi.fn(async () => ({ success: true }))

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: { create, update, remove, sendMessage }
    })

    const res = await openProtectedTabWithResult("google.com", "freeze", {
      active: false
    })
    expect(res.success).toBe(true)
    expect(create).toHaveBeenCalledWith({
      url: "about:blank",
      active: false
    })
    expect(update).toHaveBeenCalledWith(88, {
      url: "https://google.com/",
      active: false
    })
    expect(events.indexOf("create:about:blank")).toBeLessThan(
      events.indexOf("dnr")
    )
    expect(events.indexOf("dnr")).toBeLessThan(
      events.indexOf("update:88:https://google.com/")
    )
    expect(events.indexOf("badge")).toBeLessThan(
      events.indexOf("update:88:https://google.com/")
    )
    expect(mockAction.badges.get(88)).toEqual({ text: "F", color: "#f97316" })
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

  it("preserves two-phase initializing tabs while still on about:blank and prunes closed ones", async () => {
    const mockDnr = createMockDnrApi(
      [],
      [
        {
          id: 30080,
          action: {
            type: "redirect" as chrome.declarativeNetRequest.RuleActionType,
            redirect: { url: "https://example.com/" }
          },
          condition: {
            urlFilter: "|http",
            excludedRequestDomains: ["example.com"]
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
          { id: 40, url: "about:blank", active: false }
        ])
      }
    })

    await saveFreezeTabState({
      "40": {
        tabId: 40,
        lockedUrl: "https://example.com/",
        title: "https://example.com/",
        mode: "freeze",
        ruleId: 30080,
        allowRuleId: 30081,
        createdAt: "2026-01-01T00:00:00.000Z"
      },
      "41": {
        tabId: 41,
        lockedUrl: "https://closed.example.com/",
        title: "Closed",
        mode: "freeze",
        ruleId: 30082,
        allowRuleId: 30083,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    })

    await markTabInitializing(40, "https://example.com/")
    await markTabInitializing(41, "https://closed.example.com/")

    const summary = await reconcileFreezeState()
    expect(summary).toEqual({ prunedCount: 1, restoredCount: 0 })
    expect((await listFreezeEntries()).map((e) => e.tabId)).toEqual([40])
    expect(await getTabInitializing(40)).not.toBeNull()
    expect(await getTabInitializing(41)).toBeNull()
    expect(mockDnr.getSessionRulesSnapshot().map((r) => r.id)).toEqual([30080])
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

  it("updates locked URL with allowSameDomain + initializing when navigating, or strict when not navigating", async () => {
    const mockDnr = createMockDnrApi()
    const mockAction = createMockActionApi()
    const tabsUpdate = vi.fn(async () => ({}))
    const sendMessage = vi.fn(async () => ({}))

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: { update: tabsUpdate, sendMessage }
    })

    await protectCurrentTabWithResult(
      40,
      "https://old.example.com/",
      "Old Page",
      "freeze"
    )

    const navRes = await updateProtectedTabUrlWithResult(
      40,
      "new.example.com/page",
      { navigate: true }
    )
    expect(navRes.success).toBe(true)
    expect(navRes.data?.lockedUrl).toBe("https://new.example.com/page")
    expect(await getTabInitializing(40)).toMatchObject({
      targetUrl: "https://new.example.com/page"
    })
    expect(tabsUpdate).toHaveBeenCalledWith(40, {
      url: "https://new.example.com/page"
    })

    tabsUpdate.mockClear()
    const stayRes = await updateProtectedTabUrlWithResult(
      40,
      "https://strict.example.com/",
      { navigate: false }
    )
    expect(stayRes.success).toBe(true)
    expect(await getTabInitializing(40)).toBeNull()
    expect(tabsUpdate).not.toHaveBeenCalled()
    expect(mockDnr.getSessionRulesSnapshot()).toHaveLength(2)

    const invalidRes = await updateProtectedTabUrlWithResult(
      40,
      "javascript:alert(1)"
    )
    expect(invalidRes.success).toBe(false)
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
