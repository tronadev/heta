import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  createMockContextMenusApi,
  createMockEvent,
  createMockWebNavigationApi
} from "../chromeMocks"

const mockCore = vi.hoisted(() => ({
  applyBlockRules: vi.fn(async () => ({ success: true, message: "ok" })),
  applyTabFreezeRule: vi.fn(async () => true),
  clearRedirectBadgeTimer: vi.fn(),
  findMatchingRedirectRule: vi.fn(() => null),
  flashRedirectBadge: vi.fn(async () => {}),
  getCurrentState: vi.fn(async () => ({
    blockedDomains: [] as { id: string; domain: string; modifiedAt: string }[],
    redirectRules: [] as {
      id: string
      fromUrl: string
      toUrl: string
      enabled?: boolean
      modifiedAt: string
    }[]
  })),
  getFreezeRuleId: vi.fn((tabId: number) => 30000 + tabId),
  getFreezeTabState: vi.fn(
    async (): Promise<
      Record<
        string,
        {
          tabId: number
          lockedUrl: string
          title: string
          mode: "freeze" | "anti-redirect"
          ruleId: number
          createdAt: string
        }
      >
    > => ({})
  ),
  getRedirectBadgeEnabled: vi.fn(async () => false),
  handleContextMenuClick: vi.fn(async () => {}),
  hasActiveRedirectBadge: vi.fn(() => false),
  OPEN_INSTANCE_TABS_MESSAGE: "HETA_OPEN_INSTANCE_TABS",
  openInstanceTabs: vi.fn(async () => ({
    success: true,
    message: "Opened 2 tab(s) in a new window.",
    tabCount: 2
  })),
  removeTabFreezeRule: vi.fn(async () => true),
  saveFreezeTabState: vi.fn(async () => true),
  syncFreezeBadge: vi.fn(async () => {}),
  unprotectTab: vi.fn(async () => true),
  updateContextMenuDebugInfo: vi.fn(async () => {}),
  updateContextMenus: vi.fn(async () => {})
}))

vi.mock("../../core", () => mockCore)

import background from "../../entrypoints/background"

const flushAsync = () => new Promise((resolve) => setTimeout(resolve, 10))

describe("background entrypoint", () => {
  const setupBackground = () => {
    const onInstalled = createMockEvent<[chrome.runtime.InstalledDetails]>()
    const onStartup = createMockEvent<[]>()
    const onMessage = createMockEvent<
      [unknown, chrome.runtime.MessageSender, (response?: unknown) => void]
    >()
    const onRemoved = createMockEvent<[number]>()
    const onActivated = createMockEvent<
      [Parameters<Parameters<typeof chrome.tabs.onActivated.addListener>[0]>[0]]
    >()
    const onUpdated = createMockEvent<
      Parameters<Parameters<typeof chrome.tabs.onUpdated.addListener>[0]>
    >()
    const contextMenus = createMockContextMenusApi()
    const webNavigation = createMockWebNavigationApi()
    const tabsUpdate = vi.fn(async () => ({}))
    const tabsGet = vi.fn(async () => ({
      id: 1,
      url: "https://allowed.example.com/next",
      title: "Next"
    }))

    vi.stubGlobal("chrome", {
      runtime: {
        onInstalled: onInstalled.event,
        onStartup: onStartup.event,
        onMessage: onMessage.event
      },
      contextMenus: contextMenus.api,
      tabs: {
        onRemoved: onRemoved.event,
        onActivated: onActivated.event,
        onUpdated: onUpdated.event,
        update: tabsUpdate,
        get: tabsGet
      },
      webNavigation: webNavigation.api
    })

    background.main()

    return {
      onInstalled,
      onStartup,
      onMessage,
      onRemoved,
      onActivated,
      onUpdated,
      contextMenus,
      webNavigation,
      tabsUpdate,
      tabsGet
    }
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("syncs context menus, freeze badge, and existing block rules on install/update", async () => {
    mockCore.getCurrentState.mockResolvedValueOnce({
      blockedDomains: [
        { id: "1", domain: "example.com", modifiedAt: "2026-01-01T00:00:00.000Z" }
      ],
      redirectRules: []
    })
    const { onInstalled } = setupBackground()

    onInstalled.emit({ reason: "update", previousVersion: "1.9.0" })
    await flushAsync()

    expect(mockCore.updateContextMenus).toHaveBeenCalledTimes(1)
    expect(mockCore.syncFreezeBadge).toHaveBeenCalledTimes(1)
    expect(mockCore.applyBlockRules).toHaveBeenCalledWith([
      { id: "1", domain: "example.com", modifiedAt: "2026-01-01T00:00:00.000Z" }
    ])
  })

  it("unprotects closed tabs on tabs.onRemoved", () => {
    const { onRemoved } = setupBackground()
    onRemoved.emit(42)
    expect(mockCore.unprotectTab).toHaveBeenCalledWith(42)
  })

  it("responds to HETA_GET_TAB_FREEZE_STATE message", async () => {
    const entry = {
      tabId: 5,
      lockedUrl: "https://locked.example.com",
      title: "Locked",
      mode: "freeze" as const,
      ruleId: 30005,
      createdAt: "2026-01-01T00:00:00.000Z"
    }
    mockCore.getFreezeTabState.mockResolvedValueOnce({ "5": entry })

    const { onMessage } = setupBackground()
    const sendResponse = vi.fn()
    const results = onMessage.emit(
      { type: "HETA_GET_TAB_FREEZE_STATE" },
      { tab: { id: 5 } as chrome.tabs.Tab },
      sendResponse
    )
    expect(results).toContain(true)
    await flushAsync()
    expect(sendResponse).toHaveBeenCalledWith({ entry })
  })

  it("handles HETA_OPEN_INSTANCE_TABS message asynchronously", async () => {
    const { onMessage } = setupBackground()
    const sendResponse = vi.fn()
    const results = onMessage.emit(
      {
        type: "HETA_OPEN_INSTANCE_TABS",
        instanceId: "inst-1",
        mode: "new-window",
        windowId: 7
      },
      {},
      sendResponse
    )

    expect(results).toContain(true)
    await flushAsync()

    expect(mockCore.openInstanceTabs).toHaveBeenCalledWith(
      "inst-1",
      "new-window",
      7
    )
    expect(sendResponse).toHaveBeenCalledWith({
      result: {
        success: true,
        message: "Opened 2 tab(s) in a new window.",
        tabCount: 2
      }
    })
  })

  it("reverts unauthorized URL updates in freeze mode", async () => {
    mockCore.getFreezeTabState.mockResolvedValue({
      "9": {
        tabId: 9,
        lockedUrl: "https://locked.example.com",
        title: "Locked",
        mode: "freeze",
        ruleId: 30009,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    })
    const { onUpdated, tabsUpdate } = setupBackground()

    onUpdated.emit(
      9,
      { url: "https://evil.example.com" },
      { id: 9 } as chrome.tabs.Tab
    )
    await flushAsync()

    expect(tabsUpdate).toHaveBeenCalledWith(9, {
      url: "https://locked.example.com"
    })
  })

  it("allows user-initiated navigation in anti-redirect mode and restores rule on complete", async () => {
    mockCore.getFreezeTabState.mockResolvedValue({
      "11": {
        tabId: 11,
        lockedUrl: "https://start.example.com",
        title: "Start",
        mode: "anti-redirect",
        ruleId: 30011,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    })
    const { onMessage, webNavigation, onUpdated } = setupBackground()

    onMessage.emit(
      { type: "HETA_USER_GESTURE", timestamp: Date.now() },
      { tab: { id: 11 } as chrome.tabs.Tab },
      vi.fn()
    )

    await webNavigation.triggerBeforeNavigate({
      tabId: 11,
      url: "https://allowed.example.com/next"
    })
    expect(mockCore.removeTabFreezeRule).toHaveBeenCalledWith(30011)

    onUpdated.emit(
      11,
      { status: "complete" },
      { id: 11 } as chrome.tabs.Tab
    )
    await flushAsync()

    expect(mockCore.saveFreezeTabState).toHaveBeenCalled()
    expect(mockCore.applyTabFreezeRule).toHaveBeenCalledWith({
      tabId: 11,
      ruleId: 30011,
      allowRuleId: undefined,
      lockedUrl: "https://allowed.example.com/next",
      mode: "anti-redirect"
    })
  })
})
