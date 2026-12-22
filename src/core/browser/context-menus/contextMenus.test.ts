import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import type { ContextMenuSettings, InstanceRecord } from "../../types"
import { updateContextMenus } from "./builder"
import {
  MENU_ADD_TAB,
  MENU_OPEN_POPUP,
  MENU_OPEN_SELECTION_FREEZE,
  MENU_OPEN_SELECTION_ROOT,
  MENU_OPEN_URL_FREEZE,
  MENU_OPEN_URL_ROOT,
  MENU_POP_TAB,
  MENU_PROTECT_CURRENT_FREEZE,
  MENU_PROTECT_CURRENT_ROOT,
  MENU_PROTECT_CURRENT_UNPROTECT,
  MENU_PUSH_TAB
} from "./constants"
import {
  getLastClickedAnchorInfo,
  getSelectedOrAnchorUrl,
  setLastClickedAnchorInfo
} from "./debugState"
import { handleContextMenuClick } from "./handlers"

const mockState = vi.hoisted(() => ({
  settings: {
    instanceSection: "flat",
    protectCurrentTab: "cascading",
    openUrl: "cascading",
    openSelection: "cascading"
  } as ContextMenuSettings,
  linkedInstanceId: null as string | null,
  instances: [] as InstanceRecord[],
  showDebugInfo: false,
  localePreference: "en" as string
}))

const mockDnr = vi.hoisted(() => ({
  openProtectedTab: vi.fn(async () => null),
  protectCurrentTab: vi.fn(async () => null),
  unprotectTab: vi.fn(async () => true)
}))

const mockNav = vi.hoisted(() => ({
  openPopupWithNavigation: vi.fn(async () => {})
}))

const mockTabsApi = vi.hoisted(() => ({
  getActiveTab: vi.fn(async () => ({
    id: 1,
    url: "https://example.com/page",
    title: "Example",
    groupId: -1
  })),
  isHttpUrl: (value: string | undefined): value is string =>
    typeof value === "string" && /^https?:\/\//i.test(value),
  closeTabs: vi.fn(async () => true),
  openTab: vi.fn(async () => ({ id: 99 })),
  captureCurrentWindowSnapshot: vi.fn(async () => ({ tabs: [], groups: [] })),
  openTabsWithMode: vi.fn(async () => true),
  resolveOpenableUrl: (raw: string) => {
    const trimmed = raw.trim()
    if (!trimmed) return ""
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)) return trimmed
    return `https://${trimmed}`
  }
}))

vi.mock("../../storage/stateStore", () => ({
  getContextMenuSettings: vi.fn(async () => mockState.settings),
  getContextMenuUrlInfoEnabled: vi.fn(async () => mockState.showDebugInfo),
  getLinkedContextMenuInstanceId: vi.fn(async () => mockState.linkedInstanceId),
  getInstances: vi.fn(async () => mockState.instances),
  getInstancesInitialized: vi.fn(async () => true),
  saveInstances: vi.fn(async (next: InstanceRecord[]) => {
    mockState.instances = next
    return true
  }),
  saveInstancesInitialized: vi.fn(async () => true),
  saveLinkedContextMenuInstanceId: vi.fn(async (id: string | null) => {
    mockState.linkedInstanceId = id
    return true
  })
}))

vi.mock("../../i18n/preference", () => ({
  resolveStoredEffectiveLocale: vi.fn(async () => ({
    preference: mockState.localePreference,
    locale: mockState.localePreference,
    browserLanguage: mockState.localePreference
  }))
}))
vi.mock("../../freeze-tab", () => mockDnr)
vi.mock("../navigation", () => mockNav)
vi.mock("../tabsApi", () => mockTabsApi)

const createMockChrome = () => {
  const createdItems: chrome.contextMenus.CreateProperties[] = []
  const removeAll = vi.fn(async () => {})
  const create = vi.fn((props: chrome.contextMenus.CreateProperties) => {
    createdItems.push(props)
    return props.id ?? ""
  })
  const update = vi.fn()
  const tabsRemove = vi.fn(async () => {})
  const tabsCreate = vi.fn(async () => ({ id: 99 }))

  vi.stubGlobal("chrome", {
    contextMenus: {
      removeAll,
      create,
      update
    },
    tabs: {
      remove: tabsRemove,
      create: tabsCreate,
      get: vi.fn(async () => ({ url: "https://example.com" }))
    }
  })

  return { createdItems, removeAll, create, update, tabsRemove, tabsCreate }
}

describe("context-menus", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers()
    mockState.settings = {
      instanceSection: "flat",
      protectCurrentTab: "cascading",
      openUrl: "cascading",
      openSelection: "cascading"
    }
    mockState.linkedInstanceId = null
    mockState.instances = []
    mockState.showDebugInfo = false
    mockState.localePreference = "en"
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  describe("debugState / getSelectedOrAnchorUrl", () => {
    it("prefers explicit selection URL over anchor text", () => {
      setLastClickedAnchorInfo({
        anchorText: "https://anchor.example.com",
        tabId: 1
      })

      const resolved = getSelectedOrAnchorUrl(
        {
          selectionText: "selected.example.org/path"
        } as chrome.contextMenus.OnClickData,
        { id: 1 } as chrome.tabs.Tab
      )

      expect(resolved).toBe("https://selected.example.org/path")
    })

    it("falls back to right-clicked anchor text for the same tab and expires after 15s", () => {
      setLastClickedAnchorInfo({
        anchorText: "https://anchor.example.com/item",
        tabId: 7
      })

      expect(
        getSelectedOrAnchorUrl(
          {} as chrome.contextMenus.OnClickData,
          { id: 7 } as chrome.tabs.Tab
        )
      ).toBe("https://anchor.example.com/item")

      // Different tab should not match
      expect(
        getSelectedOrAnchorUrl(
          {} as chrome.contextMenus.OnClickData,
          { id: 8 } as chrome.tabs.Tab
        )
      ).toBeNull()

      vi.advanceTimersByTime(15001)
      expect(getLastClickedAnchorInfo()).toBeNull()
    })
  })

  describe("updateContextMenus", () => {
    it("builds unified cascading menus without intermediate separators", async () => {
      const { createdItems } = createMockChrome()

      await updateContextMenus()

      const ids = createdItems.map((i) => i.id)
      expect(ids).toContain(MENU_PROTECT_CURRENT_ROOT)
      expect(ids).toContain(MENU_OPEN_URL_ROOT)
      expect(ids).toContain(MENU_OPEN_SELECTION_ROOT)
      expect(ids).toContain(MENU_OPEN_POPUP)
      expect(ids.some((id) => String(id).startsWith("heta_sep_protect_"))).toBe(
        false
      )
    })

    it("builds flat and hidden sections with separators in mixed mode", async () => {
      const { createdItems } = createMockChrome()
      mockState.settings = {
        instanceSection: "flat",
        protectCurrentTab: "flat",
        openUrl: "hidden",
        openSelection: "cascading"
      }

      await updateContextMenus()

      const byId = new Map(createdItems.map((i) => [i.id, i]))
      expect(byId.has(MENU_PROTECT_CURRENT_ROOT)).toBe(false)
      expect(byId.get(MENU_PROTECT_CURRENT_UNPROTECT)?.title).toBe(
        "Protect current tab > Unprotect Tab"
      )
      expect(byId.has(MENU_OPEN_URL_ROOT)).toBe(false)
      expect(byId.has(MENU_OPEN_URL_FREEZE)).toBe(false)
      expect(byId.has(MENU_OPEN_SELECTION_ROOT)).toBe(true)
      expect(byId.has("heta_sep_protect_flat")).toBe(true)
      expect(byId.has("heta_sep_open_selection_cascading")).toBe(true)
    })

    it("renders context menu labels in Vietnamese when locale is vi", async () => {
      const { createdItems } = createMockChrome()
      mockState.localePreference = "vi"

      await updateContextMenus()

      const byId = new Map(createdItems.map((i) => [i.id, i]))
      expect(byId.get(MENU_PROTECT_CURRENT_ROOT)?.title).toBe(
        "Bảo vệ tab hiện tại"
      )
      expect(byId.get(MENU_OPEN_POPUP)?.title).toBe("Mở Heta")
    })

    it("coalesces overlapping updateContextMenus calls without interleaving duplicate IDs", async () => {
      const liveIds = new Set<string>()
      const duplicates: string[] = []
      let releaseFirstRemove!: () => void
      let removeCallCount = 0

      const removeAll = vi.fn(async () => {
        removeCallCount += 1
        if (removeCallCount === 1) {
          await new Promise<void>((resolve) => {
            releaseFirstRemove = resolve
          })
        }
        liveIds.clear()
      })

      const create = vi.fn((props: chrome.contextMenus.CreateProperties) => {
        const id = String(props.id ?? "")
        if (liveIds.has(id)) {
          duplicates.push(id)
        }
        liveIds.add(id)
        return id
      })

      const titlesByRebuild: string[] = []
      const createSpy = vi.fn((props: chrome.contextMenus.CreateProperties) => {
        create(props)
        if (props.id === MENU_OPEN_POPUP && props.title) {
          titlesByRebuild.push(props.title)
        }
        return props.id ?? ""
      })

      vi.stubGlobal("chrome", {
        contextMenus: { removeAll, create: createSpy, update: vi.fn() },
        tabs: {
          remove: vi.fn(async () => {}),
          create: vi.fn(async () => ({ id: 99 })),
          get: vi.fn(async () => ({ url: "https://example.com" }))
        }
      })

      mockState.localePreference = "en"
      const p1 = updateContextMenus()

      // Switch locale while first rebuild is still waiting on removeAll()
      mockState.localePreference = "vi"
      const p2 = updateContextMenus()
      const p3 = updateContextMenus()

      releaseFirstRemove()
      await Promise.all([p1, p2, p3])

      expect(duplicates).toEqual([])
      expect(removeCallCount).toBe(2)
      expect(titlesByRebuild[titlesByRebuild.length - 1]).toBe("Mở Heta")
    })
  })

  describe("handleContextMenuClick", () => {
    it("adds, pushes, and pops tabs on the linked instance using current tab (not linkUrl)", async () => {
      createMockChrome()
      mockState.linkedInstanceId = "inst-1"
      mockState.instances = [
        {
          id: "inst-1",
          name: "Work",
          color: "#0f766e",
          icon: "layers",
          tabs: [],
          createdAt: "2026-01-01T00:00:00.000Z",
          modifiedAt: "2026-01-01T00:00:00.000Z",
          lastSavedAt: "2026-01-01T00:00:00.000Z",
          lastOpenedAt: null
        }
      ]

      // Add tab (keep open) while right-clicking a link B on page A -> saves page A
      await handleContextMenuClick(
        {
          menuItemId: MENU_ADD_TAB,
          linkUrl: "https://link-b.example.com",
          pageUrl: "https://one.example.com"
        } as chrome.contextMenus.OnClickData,
        { id: 10, title: "One", url: "https://one.example.com" } as chrome.tabs.Tab
      )
      expect(mockState.instances[0].tabs).toHaveLength(1)
      expect(mockState.instances[0].tabs[0]?.url).toBe("https://one.example.com")
      expect(mockState.instances[0].tabs[0]?.title).toBe("One")
      expect(mockTabsApi.closeTabs).not.toHaveBeenCalled()

      // Push tab (add & close) while right-clicking a link -> saves page Two & closes tab 11
      await handleContextMenuClick(
        {
          menuItemId: MENU_PUSH_TAB,
          linkUrl: "https://other-link.example.com",
          pageUrl: "https://two.example.com"
        } as chrome.contextMenus.OnClickData,
        { id: 11, title: "Two", url: "https://two.example.com" } as chrome.tabs.Tab
      )
      expect(mockState.instances[0].tabs).toHaveLength(2)
      expect(mockState.instances[0].tabs[0]?.url).toBe("https://two.example.com")
      expect(mockTabsApi.closeTabs).toHaveBeenCalledWith([11])

      // Pop tab (opens top tab via openTab adapter & removes)
      await handleContextMenuClick({
        menuItemId: MENU_POP_TAB
      } as chrome.contextMenus.OnClickData)
      expect(mockState.instances[0].tabs).toHaveLength(1)
      expect(mockTabsApi.openTab).toHaveBeenCalledWith(
        "https://two.example.com",
        { active: true }
      )
    })

    it("dispatches protection actions and open popup action", async () => {
      createMockChrome()

      await handleContextMenuClick(
        {
          menuItemId: MENU_PROTECT_CURRENT_FREEZE
        } as chrome.contextMenus.OnClickData,
        {
          id: 5,
          title: "Protected",
          url: "https://protect.example.com"
        } as chrome.tabs.Tab
      )
      expect(mockDnr.protectCurrentTab).toHaveBeenCalledWith(
        5,
        "https://protect.example.com",
        "Protected",
        "freeze"
      )

      await handleContextMenuClick({
        menuItemId: MENU_OPEN_SELECTION_FREEZE,
        selectionText: "https://selected.example.com"
      } as chrome.contextMenus.OnClickData)
      expect(mockDnr.openProtectedTab).toHaveBeenCalledWith(
        "https://selected.example.com",
        "freeze"
      )

      await handleContextMenuClick({
        menuItemId: MENU_OPEN_POPUP
      } as chrome.contextMenus.OnClickData)
      expect(mockNav.openPopupWithNavigation).toHaveBeenCalled()
    })
  })
})
