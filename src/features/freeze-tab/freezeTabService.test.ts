import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  createMockActionApi,
  createMockDnrApi
} from "../../test/chromeMocks"
import {
  disableAllTabFreezes,
  disableTabFreeze,
  getFreezeEntries,
  getTabFreezeEntry,
  openNewProtectedTab,
  toggleTabFreeze
} from "./freezeTabService"

describe("freezeTabService", () => {
  const setupChrome = () => {
    const mockDnr = createMockDnrApi()
    const mockAction = createMockActionApi()
    const create = vi.fn(async ({ url }: { url: string }) => ({
      id: 999,
      title: "Opened Tab",
      url
    }))
    const update = vi.fn(async (id: number, props: { url?: string }) => ({
      id,
      url: props.url
    }))
    const remove = vi.fn(async () => {})
    const sendMessage = vi.fn(async () => ({ success: true }))

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: { create, update, remove, sendMessage }
    })

    return { mockDnr, mockAction, create, sendMessage }
  }

  beforeEach(async () => {
    setupChrome()
    await disableAllTabFreezes()
  })

  it("toggles freeze mode on and off and persists entry via real freezeOperations", async () => {
    const { mockDnr, mockAction } = setupChrome()

    const enableRes = await toggleTabFreeze(
      101,
      "https://example.com/page",
      "Example Page",
      "freeze"
    )
    expect(enableRes.success).toBe(true)
    expect(enableRes.data?.active).toBe(true)
    expect(enableRes.data?.entry).toMatchObject({
      tabId: 101,
      lockedUrl: "https://example.com/page",
      title: "Example Page",
      mode: "freeze"
    })
    expect(mockDnr.getSessionRulesSnapshot()).toHaveLength(2)
    expect(mockAction.badges.get(101)).toEqual({ text: "F", color: "#f97316" })

    const fetched = await getTabFreezeEntry(101)
    expect(fetched?.mode).toBe("freeze")

    // Toggle same mode -> disables
    const disableRes = await toggleTabFreeze(
      101,
      "https://example.com/page",
      "Example Page",
      "freeze"
    )
    expect(disableRes.success).toBe(true)
    expect(disableRes.data).toEqual({ active: false, entry: null })
    expect(await getTabFreezeEntry(101)).toBeNull()
    expect(mockDnr.getSessionRulesSnapshot()).toHaveLength(0)
  })

  it("switches between freeze and anti-redirect modes cleanly", async () => {
    setupChrome()

    await toggleTabFreeze(102, "https://test.org", "Test Org", "freeze")
    const switchRes = await toggleTabFreeze(
      102,
      "https://test.org",
      "Test Org",
      "anti-redirect"
    )

    expect(switchRes.success).toBe(true)
    expect(switchRes.data?.entry?.mode).toBe("anti-redirect")
    expect((await getTabFreezeEntry(102))?.mode).toBe("anti-redirect")
  })

  it("lists all entries and clears all via disableAllTabFreezes", async () => {
    setupChrome()

    await toggleTabFreeze(101, "https://a.com", "A", "freeze")
    await toggleTabFreeze(102, "https://b.com", "B", "anti-redirect")
    expect((await getFreezeEntries()).length).toBe(2)

    const clearRes = await disableAllTabFreezes()
    expect(clearRes.success).toBe(true)
    expect(clearRes.data?.count).toBe(2)
    expect(await getFreezeEntries()).toHaveLength(0)
  })

  it("opens a new protected tab via openNewProtectedTab and validates invalid URLs", async () => {
    setupChrome()

    const invalid = await openNewProtectedTab("javascript:alert(1)", "freeze")
    expect(invalid.success).toBe(false)

    const valid = await openNewProtectedTab("site.com", "freeze", {
      active: false
    })
    expect(valid.success).toBe(true)
    expect(valid.data?.lockedUrl).toBe("https://site.com/")

    await disableTabFreeze(999)
    expect(await getTabFreezeEntry(999)).toBeNull()
  })
})
