import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { saveToStorage } from "../storage/extensionStorage"
import { STORAGE_KEYS } from "../storage/keys"
import {
  getInstancesInitialized,
  getLinkedContextMenuInstanceId,
  saveLinkedContextMenuInstanceId
} from "../storage/stateStore"
import {
  buildTabsFromUrls,
  getMostRecentlyOpened,
  getMostRecentlySaved,
  getSavedGroupCount,
  validateInstanceName
} from "./instanceDomain"
import {
  addMultipleUrlsToInstance,
  addTabToInstance,
  createNewInstance,
  deleteInstance,
  emptyInstanceTabs,
  openInstanceTabs,
  popTabFromInstance,
  reconcileLinkedInstanceAfterBulkReplace,
  saveCurrentTabsToInstance
} from "./instanceOperations"
import {
  initializeInstanceSystem,
  loadInstances,
  replaceAllInstances
} from "./instanceRepository"

const mockUpdateContextMenus = vi.hoisted(() => vi.fn(async () => {}))

const mockTabsApi = vi.hoisted(() => ({
  getActiveTab: vi.fn<() => Promise<chrome.tabs.Tab | null>>(async () => null),
  captureCurrentWindowSnapshot: vi.fn(async () => ({
    tabs: [
      {
        title: "Alpha",
        url: "https://alpha.example.com",
        groupId: 1,
        groupKey: "group-1",
        pinned: false
      },
      {
        title: "Beta",
        url: "https://beta.example.com",
        groupId: null,
        groupKey: null,
        pinned: false
      }
    ],
    groups: [
      { id: "group-1", title: "Docs", color: "blue" as const, collapsed: true }
    ]
  })),
  openTabsWithMode: vi.fn(async () => true),
  openTab: vi.fn(async () => ({ id: 99 })),
  closeTabs: vi.fn(async () => true),
  isHttpUrl: (value: string | undefined): value is string =>
    typeof value === "string" && /^https?:\/\//i.test(value),
  resolveOpenableUrl: (raw: string) => {
    const trimmed = raw.trim()
    if (!trimmed) return ""
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed)) return trimmed
    return `https://${trimmed}`
  }
}))

vi.mock("../browser/context-menus/builder", () => ({
  updateContextMenus: mockUpdateContextMenus
}))

vi.mock("../browser/tabsApi", () => mockTabsApi)

describe("core/instances", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("validates names and normalizes URLs when building tabs", () => {
    expect(validateInstanceName("   ").valid).toBe(false)
    expect(validateInstanceName("A").valid).toBe(false)
    expect(validateInstanceName("Work").valid).toBe(true)

    const built = buildTabsFromUrls([
      "example.com/a",
      "   ",
      "https://two.example.org/b"
    ])
    expect(built).toEqual([
      {
        title: "example.com",
        url: "https://example.com/a",
        groupId: null,
        groupKey: null,
        pinned: false
      },
      {
        title: "two.example.org",
        url: "https://two.example.org/b",
        groupId: null,
        groupKey: null,
        pinned: false
      }
    ])
  })

  it("initializes Default Instance only once and does not recreate it after deletion", async () => {
    await initializeInstanceSystem()
    const afterFirst = await loadInstances()
    expect(afterFirst).toHaveLength(1)
    expect(afterFirst[0]?.name).toBe("Default Instance")
    expect(getSavedGroupCount(afterFirst[0]!)).toBe(1)
    expect(await getInstancesInitialized()).toBe(true)

    await deleteInstance(afterFirst[0]!.id)
    expect(await loadInstances()).toEqual([])

    // Deleting all instances must NOT cause Default Instance to reappear
    await initializeInstanceSystem()
    expect(await loadInstances()).toEqual([])
  })

  it("creates with groups, reports storage failure, saves, empties without touching lastSavedAt, and deletes", async () => {
    const emptyRes = await createNewInstance(
      { name: "Empty", color: "#000000", icon: "grid" },
      false
    )
    expect(emptyRes.success).toBe(true)
    expect(emptyRes.data?.tabs).toEqual([])
    expect(emptyRes.data?.lastSavedAt).toBeNull()

    const withTabsRes = await createNewInstance(
      { name: "Work", color: "#0f766e", icon: "grid" },
      true
    )
    expect(withTabsRes.success).toBe(true)
    expect(withTabsRes.data?.tabs).toHaveLength(2)
    expect(withTabsRes.data?.groups).toHaveLength(1)

    const emptyId = emptyRes.data!.id
    await saveLinkedContextMenuInstanceId(emptyId)

    const savedRes = await saveCurrentTabsToInstance(emptyId)
    expect(savedRes.success).toBe(true)
    expect(savedRes.tabCount).toBe(2)
    expect(mockUpdateContextMenus).toHaveBeenCalledTimes(1)

    const [afterSave] = await loadInstances()
    const savedAtBeforeEmpty = afterSave?.lastSavedAt
    expect(savedAtBeforeEmpty).not.toBeNull()

    const emptied = await emptyInstanceTabs(emptyId)
    expect(emptied.success).toBe(true)
    expect(mockUpdateContextMenus).toHaveBeenCalledTimes(2)

    const [afterEmpty] = await loadInstances()
    expect(afterEmpty?.tabs).toEqual([])
    expect(afterEmpty?.groups).toBeUndefined()
    // Emptying must NOT overwrite lastSavedAt
    expect(afterEmpty?.lastSavedAt).toBe(savedAtBeforeEmpty)

    // Deleting linked instance clears link and syncs context menu
    const deleted = await deleteInstance(emptyId)
    expect(deleted.success).toBe(true)
    expect(await getLinkedContextMenuInstanceId()).toBeNull()
    expect(mockUpdateContextMenus).toHaveBeenCalledTimes(3)
  })

  it("opens instance tabs with mode and updates lastOpenedAt without mutating modifiedAt", async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"))

    const created = await createNewInstance(
      { name: "Reading", color: "#0f766e", icon: "grid" },
      false,
      [{ title: "Doc", url: "https://example.com/doc", groupId: null }]
    )
    const originalModifiedAt = created.data!.modifiedAt

    vi.setSystemTime(new Date("2026-01-02T00:00:00.000Z"))
    const openRes = await openInstanceTabs(created.data!.id, "new-window", 5)
    expect(openRes.success).toBe(true)
    expect(mockTabsApi.openTabsWithMode).toHaveBeenCalledWith({
      tabs: [{ title: "Doc", url: "https://example.com/doc", groupId: null }],
      groups: undefined,
      mode: "new-window",
      windowId: 5,
      instanceName: "Reading",
      instanceColor: "#0f766e"
    })

    const [updated] = await loadInstances()
    expect(updated?.lastOpenedAt).toBe("2026-01-02T00:00:00.000Z")
    expect(updated?.modifiedAt).toBe(originalModifiedAt)
  })

  it("adds/pushes current tab, adds normalized multiple URLs, pops via openTab, and syncs menus", async () => {
    const created = await createNewInstance(
      { name: "Queue", color: "#0f766e", icon: "grid" },
      false
    )
    const instId = created.data!.id
    await saveLinkedContextMenuInstanceId(instId)

    // Rejects non-HTTP tab
    expect(
      (
        await addTabToInstance(instId, {
          tab: {
            id: 1,
            url: "chrome://extensions",
            title: "Ext"
          } as chrome.tabs.Tab
        })
      ).success
    ).toBe(false)

    // Pushes valid tab and closes via closeTabs adapter
    const pushed = await addTabToInstance(instId, {
      tab: {
        id: 7,
        url: "https://example.com/article",
        title: "Article",
        groupId: 3
      } as chrome.tabs.Tab,
      closeTabAfter: true
    })
    expect(pushed.success).toBe(true)
    expect(mockTabsApi.closeTabs).toHaveBeenCalledWith([7])
    expect(mockUpdateContextMenus).toHaveBeenCalledTimes(1)

    // Adds multiple URLs (normalizing schemeless entries)
    const added = await addMultipleUrlsToInstance(instId, [
      "second.example.com/path",
      "   ",
      "https://first.example.com"
    ])
    expect(added.success).toBe(true)
    expect(added.tabCount).toBe(3)
    expect(mockUpdateContextMenus).toHaveBeenCalledTimes(2)

    // Pops top tab using openTab adapter with normalized URL
    const popped = await popTabFromInstance(instId)
    expect(popped.success).toBe(true)
    expect(popped.tabCount).toBe(2)
    expect(mockTabsApi.openTab).toHaveBeenCalledWith(
      "https://second.example.com/path",
      { active: true }
    )
    expect(mockUpdateContextMenus).toHaveBeenCalledTimes(3)
  })

  it("reconciles orphaned linked instance ID after profile bulk replace", async () => {
    await saveLinkedContextMenuInstanceId("gone-id")
    await replaceAllInstances([
      {
        id: "new-id",
        name: "Profile Instance",
        color: "#0f766e",
        icon: "grid",
        tabs: [],
        createdAt: "2026-01-01T00:00:00.000Z",
        modifiedAt: "2026-01-01T00:00:00.000Z",
        lastSavedAt: null,
        lastOpenedAt: null
      }
    ])

    await reconcileLinkedInstanceAfterBulkReplace()
    expect(await getLinkedContextMenuInstanceId()).toBeNull()
    expect(mockUpdateContextMenus).toHaveBeenCalled()
  })

  it("returns failure when storage write fails during createNewInstance", async () => {
    await saveToStorage(STORAGE_KEYS.INSTANCES, [])
    const origSet = globalThis.chrome.storage.local.set
    globalThis.chrome.storage.local.set = vi.fn(async () => {
      throw new Error("Quota exceeded")
    })
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {})

    try {
      const res = await createNewInstance(
        { name: "Fail", color: "#0f766e", icon: "grid" },
        false
      )
      expect(res.success).toBe(false)
    } finally {
      globalThis.chrome.storage.local.set = origSet
      errSpy.mockRestore()
    }
  })

  it("finds most recently saved and opened instances", () => {
    const list = [
      {
        id: "1",
        name: "A",
        color: "#000",
        icon: "grid",
        tabs: [],
        createdAt: "2026-01-01T00:00:00.000Z",
        modifiedAt: "2026-01-01T00:00:00.000Z",
        lastSavedAt: "2026-01-02T00:00:00.000Z",
        lastOpenedAt: null
      },
      {
        id: "2",
        name: "B",
        color: "#000",
        icon: "grid",
        tabs: [],
        createdAt: "2026-01-01T00:00:00.000Z",
        modifiedAt: "2026-01-01T00:00:00.000Z",
        lastSavedAt: "2026-01-05T00:00:00.000Z",
        lastOpenedAt: "2026-01-06T00:00:00.000Z"
      }
    ]
    expect(getMostRecentlySaved(list)?.id).toBe("2")
    expect(getMostRecentlyOpened(list)?.id).toBe("2")
    expect(getMostRecentlyOpened([])).toBeNull()
  })
})
