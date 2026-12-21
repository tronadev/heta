import { beforeEach, describe, expect, it, vi } from "vitest"

const mockTabsApi = vi.hoisted(() => ({
  getActiveTab: vi.fn<() => Promise<chrome.tabs.Tab | null>>(async () => null),
  queryCurrentWindowHttpTabs: vi.fn(async () => [
    { id: 1, title: "Alpha", url: "https://alpha.example.com", groupId: 1 },
    { id: 2, title: "Beta", url: "https://beta.example.com", groupId: null }
  ]),
  replaceTabs: vi.fn(async () => true)
}))

vi.mock("../../core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../core")>()
  return {
    ...actual,
    getActiveTab: mockTabsApi.getActiveTab,
    queryCurrentWindowHttpTabs: mockTabsApi.queryCurrentWindowHttpTabs,
    replaceTabs: mockTabsApi.replaceTabs
  }
})

import {
  addActiveTabToInstance,
  addMultipleUrlsToInstance,
  createNewInstance,
  emptyInstanceTabs,
  getMostRecentlyOpened,
  getMostRecentlySaved,
  loadInstances,
  openInstanceTabs,
  popTabFromInstance,
  removeInstanceRecord,
  saveCurrentTabsToInstance,
  validateInstanceName
} from "./instanceService"

describe("instanceService", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("validates instance names", () => {
    expect(validateInstanceName("   ").valid).toBe(false)
    expect(validateInstanceName("A").valid).toBe(false)
    expect(validateInstanceName("Work").valid).toBe(true)
  })

  it("creates, loads, saves current tabs, empties, and removes instances", async () => {
    const empty = await createNewInstance(
      { name: "Empty", color: "#000000", icon: "grid" },
      false
    )
    expect(empty.tabs).toEqual([])
    expect(empty.lastSavedAt).toBeNull()

    const withTabs = await createNewInstance(
      { name: "Work", color: "#0f766e", icon: "grid" },
      true
    )
    expect(withTabs.tabs).toHaveLength(2)
    expect(withTabs.lastSavedAt).not.toBeNull()

    const savedRes = await saveCurrentTabsToInstance(empty.id)
    expect(savedRes.success).toBe(true)
    expect(savedRes.tabCount).toBe(2)

    const emptyRes = await emptyInstanceTabs(empty.id)
    expect(emptyRes.success).toBe(true)

    await removeInstanceRecord(withTabs.id)
    const remaining = await loadInstances()
    expect(remaining).toHaveLength(1)
    expect(remaining[0]?.id).toBe(empty.id)
    expect(remaining[0]?.tabs).toEqual([])
  })

  it("opens instance tabs and updates lastOpenedAt", async () => {
    const inst = await createNewInstance(
      { name: "Reading", color: "#0f766e", icon: "grid" },
      false,
      [{ title: "Doc", url: "https://example.com/doc", groupId: null }]
    )

    const openRes = await openInstanceTabs(inst.id, true)
    expect(openRes.success).toBe(true)
    expect(mockTabsApi.replaceTabs).toHaveBeenCalledWith(
      [{ id: 0, title: "Doc", url: "https://example.com/doc", groupId: null }],
      true
    )

    const [updated] = await loadInstances()
    expect(updated?.lastOpenedAt).not.toBeNull()
  })

  it("adds active tab (with optional close), rejects non-http tab, adds multiple URLs, and pops LIFO", async () => {
    const removeTab = vi.fn(async () => {})
    const createTab = vi.fn(async () => ({ id: 99 }))
    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      tabs: { remove: removeTab, create: createTab }
    })

    const inst = await createNewInstance(
      { name: "Queue", color: "#0f766e", icon: "grid" },
      false
    )

    mockTabsApi.getActiveTab.mockResolvedValueOnce({
      id: 1,
      url: "chrome://extensions",
      title: "Extensions"
    } as chrome.tabs.Tab)
    expect((await addActiveTabToInstance(inst.id)).success).toBe(false)

    mockTabsApi.getActiveTab.mockResolvedValueOnce({
      id: 7,
      url: "https://example.com/article",
      title: "Article",
      groupId: 3
    } as chrome.tabs.Tab)
    const pushed = await addActiveTabToInstance(inst.id, true)
    expect(pushed.success).toBe(true)
    expect(removeTab).toHaveBeenCalledWith(7)

    const added = await addMultipleUrlsToInstance(inst.id, [
      "https://first.example.com",
      "   ",
      "second.example.com/path"
    ])
    expect(added.success).toBe(true)
    expect(added.instance?.tabs).toHaveLength(3)

    const popped = await popTabFromInstance(inst.id)
    expect(popped.success).toBe(true)
    expect(popped.tabCount).toBe(2)
    expect(createTab).toHaveBeenCalledWith({
      url: "https://first.example.com",
      active: true
    })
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
