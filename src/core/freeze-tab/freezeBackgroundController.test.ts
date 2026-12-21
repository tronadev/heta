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
