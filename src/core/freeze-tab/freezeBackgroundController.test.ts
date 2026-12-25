import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { createMockActionApi, createMockDnrApi } from "../../test/chromeMocks"
import { saveFreezeTabState } from "../storage/stateStore"
import {
  handleFreezeCommitted,
  handleFreezeMessage,
  handleFreezeTabUpdated,
  resetFreezeControllerTimersForTests
} from "./freezeBackgroundController"
import { FREEZE_MESSAGES, FREEZE_SUSPEND_AUTO_RESTORE_MS } from "./freezeModes"
import { getFreezeEntryById } from "./freezeRepository"
import {
  getTabInitializing,
  isRuleSuspended,
  markTabInitializing,
  resetFallbackFreezeSessionState
} from "./freezeSessionState"

const flushAsync = () => new Promise((resolve) => setTimeout(resolve, 25))

describe("freezeBackgroundController", () => {
  beforeEach(() => {
    resetFreezeControllerTimersForTests()
    resetFallbackFreezeSessionState()
  })

  afterEach(() => {
    resetFreezeControllerTimersForTests()
  })

  it("proactively suspends DNR rule on anti-redirect navigation trigger and restores on complete", async () => {
    const mockDnr = createMockDnrApi(
      [],
      [
        {
          id: 30022,
          action: {
            type: "redirect" as chrome.declarativeNetRequest.RuleActionType,
            redirect: { url: "https://start.example.com/" }
          },
          condition: {
            urlFilter: "|http",
            tabIds: [11]
          }
        }
      ]
    )
    const mockAction = createMockActionApi()
    const tabsGet = vi.fn(async () => ({
      id: 11,
      url: "https://other.example.com/article",
      title: "Article"
    }))
    const sendMessage = vi.fn(async () => ({ success: true }))

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: { get: tabsGet, sendMessage, update: vi.fn(async () => ({})) }
    })

    await saveFreezeTabState({
      "11": {
        tabId: 11,
        lockedUrl: "https://start.example.com/",
        title: "Start",
        mode: "anti-redirect",
        ruleId: 30022,
        allowRuleId: 30023,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    })

    handleFreezeMessage(
      {
        type: FREEZE_MESSAGES.USER_GESTURE,
        timestamp: Date.now(),
        isNavigationTrigger: true
      },
      { tab: { id: 11 } as chrome.tabs.Tab },
      vi.fn()
    )
    await flushAsync()

    expect(await isRuleSuspended(11)).toBe(true)
    expect(mockDnr.getSessionRulesSnapshot()).toHaveLength(0)

    handleFreezeTabUpdated(11, { status: "complete" })
    await flushAsync()

    expect(await isRuleSuspended(11)).toBe(false)
    expect((await getFreezeEntryById(11))?.lockedUrl).toBe(
      "https://other.example.com/article"
    )
    expect(mockDnr.getSessionRulesSnapshot()).toHaveLength(1)
  })

  it("finalizes canonical URL during initializing without reverting and upgrades Freeze Mode to strict ALLOW + REDIRECT", async () => {
    const mockDnr = createMockDnrApi()
    const mockAction = createMockActionApi()
    const tabsUpdate = vi.fn(async () => ({}))
    const tabsGet = vi.fn(async () => ({
      id: 12,
      url: "https://www.google.com/",
      title: "Google"
    }))

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: { get: tabsGet, update: tabsUpdate, sendMessage: vi.fn(async () => ({})) }
    })

    await saveFreezeTabState({
      "12": {
        tabId: 12,
        lockedUrl: "https://google.com/",
        title: "google.com",
        mode: "freeze",
        ruleId: 30024,
        allowRuleId: 30025,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    })
    await markTabInitializing(12, "https://google.com/")

    // Canonical redirect google.com -> www.google.com must NOT revert during initializing
    handleFreezeTabUpdated(12, { url: "https://www.google.com/" })
    await flushAsync()
    expect(tabsUpdate).not.toHaveBeenCalled()

    // On first complete, lock onto canonical URL with strict ALLOW + REDIRECT rules
    handleFreezeTabUpdated(12, { status: "complete" })
    await flushAsync()

    const updated = await getFreezeEntryById(12)
    expect(updated?.lockedUrl).toBe("https://www.google.com/")
    expect(mockDnr.getSessionRulesSnapshot()).toHaveLength(2)
  })

  it("honors Omnibox typed transition in anti-redirect mode via onCommitted", async () => {
    const mockDnr = createMockDnrApi()
    const mockAction = createMockActionApi()

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: { update: vi.fn(async () => ({})), sendMessage: vi.fn(async () => ({})) }
    })

    await saveFreezeTabState({
      "15": {
        tabId: 15,
        lockedUrl: "https://old.example.com/",
        title: "Old",
        mode: "anti-redirect",
        ruleId: 30030,
        allowRuleId: 30031,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    })

    await handleFreezeCommitted({
      frameId: 0,
      tabId: 15,
      url: "https://typed.example.com/home",
      transitionType: "typed"
    })

    expect(await isRuleSuspended(15)).toBe(true)
    const updated = await getFreezeEntryById(15)
    expect(updated?.lockedUrl).toBe("https://typed.example.com/home")
    expect(updated?.title).toBe("Old")
  })

  it("does not overwrite lockedUrl when anti-redirect auto-restore timer expires", async () => {
    vi.useFakeTimers()
    try {
      const mockDnr = createMockDnrApi()
      const mockAction = createMockActionApi()
      const tabsGet = vi.fn(async () => ({
        id: 16,
        url: "https://hijacked.example.com/",
        title: "Hijacked"
      }))

      vi.stubGlobal("chrome", {
        storage: globalThis.chrome.storage,
        declarativeNetRequest: mockDnr.api,
        action: mockAction.api,
        tabs: { get: tabsGet, sendMessage: vi.fn(async () => ({})) }
      })

      await saveFreezeTabState({
        "16": {
          tabId: 16,
          lockedUrl: "https://safe.example.com/",
          title: "Safe",
          mode: "anti-redirect",
          ruleId: 30032,
          allowRuleId: 30033,
          createdAt: "2026-01-01T00:00:00.000Z"
        }
      })

      handleFreezeMessage(
        {
          type: FREEZE_MESSAGES.USER_GESTURE,
          timestamp: Date.now(),
          isNavigationTrigger: true
        },
        { tab: { id: 16 } as chrome.tabs.Tab },
        vi.fn()
      )

      await vi.advanceTimersByTimeAsync(10)
      expect(await isRuleSuspended(16)).toBe(true)

      await vi.advanceTimersByTimeAsync(FREEZE_SUSPEND_AUTO_RESTORE_MS + 10)
      expect(await isRuleSuspended(16)).toBe(false)
      expect((await getFreezeEntryById(16))?.lockedUrl).toBe(
        "https://safe.example.com/"
      )
      expect(tabsGet).not.toHaveBeenCalled()
    } finally {
      vi.useRealTimers()
    }
  })

  it("handles OPEN_PROTECTED_TAB message from popup without sender.tab", async () => {
    const mockDnr = createMockDnrApi()
    const mockAction = createMockActionApi()
    const create = vi.fn(async ({ url }: { url: string }) => ({
      id: 77,
      title: "",
      url
    }))
    const update = vi.fn(async (id: number, props: { url?: string }) => ({
      id,
      url: props.url
    }))
    const sendResponse = vi.fn()

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: { create, update, remove: vi.fn(async () => {}), sendMessage: vi.fn(async () => ({})) }
    })

    const handled = handleFreezeMessage(
      {
        type: FREEZE_MESSAGES.OPEN_PROTECTED_TAB,
        url: "https://example.com/",
        mode: "freeze",
        active: true,
        windowId: 5
      },
      {} as chrome.runtime.MessageSender,
      sendResponse
    )
    expect(handled).toBe(true)
    await flushAsync()

    expect(create).toHaveBeenCalledWith({
      url: "about:blank",
      active: false,
      windowId: 5
    })
    expect(update).toHaveBeenCalledWith(77, {
      url: "https://example.com/",
      active: true
    })
    expect(sendResponse).toHaveBeenCalledWith(
      expect.objectContaining({
        result: expect.objectContaining({ success: true })
      })
    )
    expect(mockAction.badges.get(77)).toEqual({ text: "F", color: "#f97316" })
  })

  it("ignores about:blank complete and reverts cross-domain ad redirects during initializing", async () => {
    const mockDnr = createMockDnrApi()
    const mockAction = createMockActionApi()
    const tabsUpdate = vi.fn(async () => ({}))
    const tabsGet = vi.fn(async () => ({
      id: 13,
      url: "about:blank",
      title: ""
    }))

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: { get: tabsGet, update: tabsUpdate, sendMessage: vi.fn(async () => ({})) }
    })

    await saveFreezeTabState({
      "13": {
        tabId: 13,
        lockedUrl: "https://site.com/",
        title: "https://site.com/",
        mode: "freeze",
        ruleId: 30026,
        allowRuleId: 30027,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    })
    await markTabInitializing(13, "https://site.com/")

    // about:blank complete must NOT finalize or clear initializing
    handleFreezeTabUpdated(13, { status: "complete" })
    await flushAsync()
    expect(await getTabInitializing(13)).not.toBeNull()
    expect(mockDnr.getSessionRulesSnapshot()).toHaveLength(0)

    // Cross-domain ad redirect during initializing MUST be reverted immediately
    handleFreezeTabUpdated(13, { url: "https://ad-network.xyz/landing" })
    await flushAsync()
    expect(tabsUpdate).toHaveBeenCalledWith(13, { url: "https://site.com/" })

    // If an unrelated cross-domain URL reached complete, finalize keeps original lockedUrl and reverts
    tabsUpdate.mockClear()
    tabsGet.mockResolvedValueOnce({
      id: 13,
      url: "https://ad-network.xyz/landing",
      title: "Ad"
    })
    handleFreezeTabUpdated(13, { status: "complete" })
    await flushAsync()

    expect(await getTabInitializing(13)).toBeNull()
    expect((await getFreezeEntryById(13))?.lockedUrl).toBe("https://site.com/")
    expect(tabsUpdate).toHaveBeenCalledWith(13, { url: "https://site.com/" })
    expect(mockDnr.getSessionRulesSnapshot()).toHaveLength(2)
  })

  it("reverts unauthorized URL updates in freeze mode", async () => {
    const tabsUpdate = vi.fn(async () => ({}))
    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      tabs: { update: tabsUpdate }
    })

    await saveFreezeTabState({
      "21": {
        tabId: 21,
        lockedUrl: "https://locked.example.com/",
        title: "Locked",
        mode: "freeze",
        ruleId: 30042,
        allowRuleId: 30043,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    })

    handleFreezeTabUpdated(21, { url: "https://evil.example.com/" })
    await flushAsync()

    expect(tabsUpdate).toHaveBeenCalledWith(21, {
      url: "https://locked.example.com/"
    })
  })
})
