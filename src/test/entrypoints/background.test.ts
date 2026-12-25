import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  createMockContextMenusApi,
  createMockEvent,
  createMockWebNavigationApi
} from "../chromeMocks"

const mockCore = vi.hoisted(() => ({
  applyBlockRules: vi.fn(async () => ({ success: true, message: "ok" })),
  applyRedirectRules: vi.fn(async () => ({ success: true, message: "ok" })),
  clearRedirectBadgeTimer: vi.fn(),
  findMatchingRedirectRule: vi.fn(() => null),
  flashRedirectBadge: vi.fn(async () => {}),
  FREEZE_MESSAGES: {
    SET_STATE: "HETA_SET_FREEZE_STATE",
    GET_TAB_STATE: "HETA_GET_TAB_FREEZE_STATE",
    OPEN_PROTECTED_TAB: "HETA_OPEN_PROTECTED_TAB",
    USER_GESTURE: "HETA_USER_GESTURE",
    CONTEXT_MENU_TARGET: "HETA_CONTEXT_MENU_TARGET"
  },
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
  getRedirectBadgeEnabled: vi.fn(async () => false),
  handleContextMenuClick: vi.fn(async () => {}),
  handleFreezeBeforeNavigate: vi.fn(async () => {}),
  handleFreezeCommitted: vi.fn(async () => {}),
  handleFreezeMessage: vi.fn((_msg: unknown, _sender: unknown, _res: unknown) => false),
  handleFreezeStartup: vi.fn(async () => {}),
  handleFreezeTabRemoved: vi.fn(),
  handleFreezeTabUpdated: vi.fn(),
  hasActiveRedirectBadge: vi.fn(() => false),
  OPEN_INSTANCE_TABS_MESSAGE: "HETA_OPEN_INSTANCE_TABS",
  openInstanceTabs: vi.fn(async () => ({
    success: true,
    message: "Opened 2 tab(s) in a new window.",
    tabCount: 2
  })),
  registerCommandListener: vi.fn(),
  runAppStorageMigrations: vi.fn(async () => ({
    fromVersion: 0,
    toVersion: 2,
    appliedIds: ["v1-to-v2-storage"],
    skipped: false
  })),
  syncFreezeBadge: vi.fn(async () => {}),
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
        onUpdated: onUpdated.event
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
      webNavigation
    }
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("runs migrations before syncing context menus, freeze state, and all DNR rules on install/update", async () => {
    const callOrder: string[] = []
    mockCore.runAppStorageMigrations.mockImplementationOnce(async () => {
      callOrder.push("migrate")
      return {
        fromVersion: 0,
        toVersion: 2,
        appliedIds: ["v1-to-v2-storage"],
        skipped: false
      }
    })
    mockCore.updateContextMenus.mockImplementationOnce(async () => {
      callOrder.push("contextMenus")
    })
    mockCore.handleFreezeStartup.mockImplementationOnce(async () => {
      callOrder.push("freeze")
    })
    mockCore.applyBlockRules.mockImplementationOnce(async () => {
      callOrder.push("blockRules")
      return { success: true, message: "ok" }
    })
    mockCore.applyRedirectRules.mockImplementationOnce(async () => {
      callOrder.push("redirectRules")
      return { success: true, message: "ok" }
    })
    mockCore.getCurrentState.mockResolvedValueOnce({
      blockedDomains: [
        { id: "1", domain: "example.com", modifiedAt: "2026-01-01T00:00:00.000Z" }
      ],
      redirectRules: []
    })
    const { onInstalled, onStartup } = setupBackground()

    onInstalled.emit({ reason: "update", previousVersion: "1.1.0" })
    await flushAsync()

    expect(mockCore.runAppStorageMigrations).toHaveBeenCalledTimes(1)
    expect(callOrder[0]).toBe("migrate")
    expect(mockCore.updateContextMenus).toHaveBeenCalledTimes(1)
    expect(mockCore.handleFreezeStartup).toHaveBeenCalledTimes(1)
    expect(mockCore.applyBlockRules).toHaveBeenCalledWith([
      { id: "1", domain: "example.com", modifiedAt: "2026-01-01T00:00:00.000Z" }
    ])
    expect(mockCore.applyRedirectRules).toHaveBeenCalledWith([])

    onStartup.emit()
    await flushAsync()
    expect(mockCore.runAppStorageMigrations).toHaveBeenCalledTimes(2)
    expect(mockCore.handleFreezeStartup).toHaveBeenCalledTimes(2)
  })

  it("delegates tab removal and tab updates to freezeBackgroundController", () => {
    const { onRemoved, onUpdated } = setupBackground()

    onRemoved.emit(42)
    expect(mockCore.clearRedirectBadgeTimer).toHaveBeenCalledWith(42)
    expect(mockCore.handleFreezeTabRemoved).toHaveBeenCalledWith(42)

    onUpdated.emit(
      9,
      { url: "https://evil.example.com" },
      { id: 9 } as chrome.tabs.Tab
    )
    expect(mockCore.handleFreezeTabUpdated).toHaveBeenCalledWith(9, {
      url: "https://evil.example.com"
    })
  })

  it("delegates freeze runtime messages and returns true when async", () => {
    mockCore.handleFreezeMessage.mockReturnValueOnce(true)
    const { onMessage } = setupBackground()
    const sendResponse = vi.fn()
    const results = onMessage.emit(
      { type: "HETA_GET_TAB_FREEZE_STATE" },
      { tab: { id: 5 } as chrome.tabs.Tab },
      sendResponse
    )
    expect(results).toContain(true)
    expect(mockCore.handleFreezeMessage).toHaveBeenCalledTimes(1)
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

  it("dispatches webNavigation onBeforeNavigate and onCommitted to freeze controller", async () => {
    const { webNavigation } = setupBackground()

    await webNavigation.triggerBeforeNavigate({
      tabId: 11,
      url: "https://allowed.example.com/next"
    })
    expect(mockCore.handleFreezeBeforeNavigate).toHaveBeenCalledWith(
      expect.objectContaining({
        tabId: 11,
        url: "https://allowed.example.com/next"
      })
    )

    await webNavigation.triggerCommitted({
      tabId: 11,
      url: "https://typed.example.com/",
      transitionType: "typed"
    })
    expect(mockCore.handleFreezeCommitted).toHaveBeenCalledWith(
      expect.objectContaining({
        tabId: 11,
        url: "https://typed.example.com/",
        transitionType: "typed"
      })
    )
  })
})
