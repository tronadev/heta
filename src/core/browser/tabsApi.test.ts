import { afterEach, describe, expect, it, vi } from "vitest"

import {
  captureCurrentWindowSnapshot,
  isHttpUrl,
  isTabGroupsSupported,
  openTab,
  openTabsWithMode,
  openUrls,
  resolveOpenableUrl
} from "./tabsApi"

describe("tabsApi", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe("resolveOpenableUrl", () => {
    it("prepends https:// for URLs missing a protocol", () => {
      expect(resolveOpenableUrl("www.www.abc.com/pg/1")).toBe(
        "https://www.www.abc.com/pg/1"
      )
      expect(resolveOpenableUrl("example.com/path?a=1")).toBe(
        "https://example.com/path?a=1"
      )
      expect(resolveOpenableUrl("localhost:3000/app")).toBe(
        "https://localhost:3000/app"
      )
    })

    it("normalizes protocol-relative URLs and trims whitespace", () => {
      expect(resolveOpenableUrl("  //example.com/test  ")).toBe(
        "https://example.com/test"
      )
      expect(resolveOpenableUrl("   ")).toBe("")
    })

    it("preserves explicit URL schemes", () => {
      expect(resolveOpenableUrl("http://example.com")).toBe(
        "http://example.com"
      )
      expect(resolveOpenableUrl("https://example.com")).toBe(
        "https://example.com"
      )
      expect(resolveOpenableUrl("chrome://extensions")).toBe(
        "chrome://extensions"
      )
      expect(resolveOpenableUrl("about:blank")).toBe("about:blank")
      expect(resolveOpenableUrl("view-source:https://example.com")).toBe(
        "view-source:https://example.com"
      )
    })
  })

  describe("openUrls", () => {
    it("opens normalized URLs in Chrome tabs and skips blank entries", async () => {
      const create = vi.fn(async () => ({ id: 1 }))
      vi.stubGlobal("chrome", {
        tabs: { create }
      })

      await openUrls([
        "www.www.abc.com/pg/1",
        "   ",
        "http://plain.example.com"
      ])

      expect(create).toHaveBeenCalledTimes(2)
      expect(create).toHaveBeenNthCalledWith(1, {
        url: "https://www.www.abc.com/pg/1",
        active: false
      })
      expect(create).toHaveBeenNthCalledWith(2, {
        url: "http://plain.example.com",
        active: false
      })
    })
  })

  describe("isHttpUrl / openTab", () => {
    it("matches only http(s) URLs case-insensitively", () => {
      expect(isHttpUrl("https://example.com")).toBe(true)
      expect(isHttpUrl("HTTP://EXAMPLE.COM")).toBe(true)
      expect(isHttpUrl("chrome://extensions")).toBe(false)
      expect(isHttpUrl(undefined)).toBe(false)
    })

    it("normalizes schemeless URLs in openTab", async () => {
      const create = vi.fn(async () => ({ id: 42 }))
      vi.stubGlobal("chrome", { tabs: { create } })

      await openTab("example.com/path", { active: true, windowId: 9 })
      expect(create).toHaveBeenCalledWith({
        url: "https://example.com/path",
        active: true,
        windowId: 9
      })
    })
  })

  describe("captureCurrentWindowSnapshot", () => {
    it("captures HTTP tabs, pinned flags, and only non-empty tab groups with stable keys", async () => {
      vi.stubGlobal("chrome", {
        tabs: {
          query: vi.fn(async () => [
            {
              id: 1,
              windowId: 10,
              index: 0,
              title: "Pinned",
              url: "https://mail.example.com",
              groupId: -1,
              pinned: true
            },
            {
              id: 2,
              windowId: 10,
              index: 1,
              title: "Doc",
              url: "https://docs.example.com",
              groupId: 101,
              pinned: false
            },
            {
              id: 3,
              windowId: 10,
              index: 2,
              title: "Settings",
              url: "chrome://settings",
              groupId: 202,
              pinned: false
            },
            {
              id: 4,
              windowId: 10,
              index: 3,
              title: "API",
              url: "https://api.example.com",
              groupId: 101,
              pinned: false
            }
          ])
        },
        tabGroups: {
          query: vi.fn(async () => [
            { id: 101, title: "Docs", color: "blue", collapsed: true },
            { id: 202, title: "Internal Only", color: "red", collapsed: false }
          ])
        }
      })

      const snapshot = await captureCurrentWindowSnapshot()
      expect(snapshot.groups).toEqual([
        { id: "group-1", title: "Docs", color: "blue", collapsed: true }
      ])
      expect(snapshot.tabs).toEqual([
        {
          title: "Pinned",
          url: "https://mail.example.com",
          groupId: null,
          groupKey: null,
          pinned: true
        },
        {
          title: "Doc",
          url: "https://docs.example.com",
          groupId: 101,
          groupKey: "group-1",
          pinned: false
        },
        {
          title: "API",
          url: "https://api.example.com",
          groupId: 101,
          groupKey: "group-1",
          pinned: false
        }
      ])
    })

    it("falls back to flat tabs when tabGroups API is unavailable", async () => {
      vi.stubGlobal("chrome", {
        tabs: {
          query: vi.fn(async () => [
            {
              id: 1,
              index: 0,
              title: "One",
              url: "https://one.example.com",
              groupId: 55
            }
          ])
        }
      })

      expect(isTabGroupsSupported()).toBe(false)
      const snapshot = await captureCurrentWindowSnapshot()
      expect(snapshot.groups).toEqual([])
      expect(snapshot.tabs[0]?.groupKey).toBeNull()
    })
  })

  describe("openTabsWithMode", () => {
    it("opens new tabs BEFORE closing old unpinned tabs in replace mode and preserves pinned tabs", async () => {
      const order: string[] = []
      let nextId = 100
      const create = vi.fn(async ({ url }: { url: string }) => {
        order.push(`create:${url}`)
        return { id: nextId++ }
      })
      const remove = vi.fn(async (ids: number[]) => {
        order.push(`remove:${ids.join(",")}`)
      })
      const update = vi.fn(async (id: number) => {
        order.push(`activate:${id}`)
        return {}
      })
      const group = vi.fn(async () => {
        order.push("group")
        return 77
      })
      const groupUpdate = vi.fn(async () => {
        order.push("groupUpdate")
        return {}
      })

      vi.stubGlobal("chrome", {
        tabs: {
          query: vi.fn(async () => [
            { id: 1, index: 0, url: "https://pinned.example.com", pinned: true },
            { id: 2, index: 1, url: "https://old1.example.com", pinned: false },
            { id: 3, index: 2, url: "https://old2.example.com", pinned: false }
          ]),
          create,
          remove,
          update,
          group
        },
        tabGroups: { update: groupUpdate }
      })

      const ok = await openTabsWithMode({
        mode: "replace",
        tabs: [
          {
            title: "A",
            url: "a.example.com",
            groupId: null,
            groupKey: "group-1"
          },
          {
            title: "B",
            url: "https://b.example.com",
            groupId: null,
            groupKey: "group-1"
          }
        ],
        groups: [{ id: "group-1", title: "Saved", color: "green", collapsed: true }]
      })

      expect(ok).toBe(true)
      expect(order).toEqual([
        "create:https://a.example.com",
        "create:https://b.example.com",
        "group",
        "groupUpdate",
        "activate:100",
        "remove:2,3"
      ])
      expect(group).toHaveBeenCalledWith({ tabIds: [100, 101] })
      expect(groupUpdate).toHaveBeenCalledWith(77, {
        title: "Saved",
        color: "green",
        collapsed: true
      })
    })

    it("flattens all saved groups into one named group in group mode", async () => {
      let nextId = 200
      const group = vi.fn(async () => 88)
      const groupUpdate = vi.fn(async () => ({}))
      vi.stubGlobal("chrome", {
        tabs: {
          create: vi.fn(async () => ({ id: nextId++ })),
          group
        },
        tabGroups: { update: groupUpdate }
      })

      const ok = await openTabsWithMode({
        mode: "group",
        instanceName: "Research",
        instanceColor: "#0f766e",
        tabs: [
          { title: "1", url: "https://1.example.com", groupId: null, groupKey: "g1", pinned: true },
          { title: "2", url: "https://2.example.com", groupId: null, groupKey: "g2" }
        ],
        groups: [
          { id: "g1", title: "Old 1", color: "blue" },
          { id: "g2", title: "Old 2", color: "red" }
        ]
      })

      expect(ok).toBe(true)
      expect(group).toHaveBeenCalledWith({ tabIds: [200, 201] })
      expect(groupUpdate).toHaveBeenCalledWith(88, {
        title: "Research",
        color: "cyan",
        collapsed: false
      })
    })

    it("creates an unfocused window, restores groups inside it, then focuses it in new-window mode", async () => {
      const order: string[] = []
      const winCreate = vi.fn(async () => {
        order.push("winCreate")
        return { id: 55, tabs: [{ id: 300 }] }
      })
      const winUpdate = vi.fn(async () => {
        order.push("winFocus")
        return {}
      })
      const create = vi.fn(async () => {
        order.push("tabCreate")
        return { id: 301 }
      })
      const group = vi.fn(async () => {
        order.push("group")
        return 99
      })
      const groupUpdate = vi.fn(async () => {
        order.push("groupUpdate")
        return {}
      })

      vi.stubGlobal("chrome", {
        windows: { create: winCreate, update: winUpdate },
        tabs: { create, group },
        tabGroups: { update: groupUpdate }
      })

      const ok = await openTabsWithMode({
        mode: "new-window",
        tabs: [
          { title: "1", url: "1.example.com", groupId: null, groupKey: "g1" },
          { title: "2", url: "https://2.example.com", groupId: null, groupKey: "g1" }
        ],
        groups: [{ id: "g1", title: "Proj", color: "purple", collapsed: false }]
      })

      expect(ok).toBe(true)
      expect(winCreate).toHaveBeenCalledWith({
        url: "https://1.example.com",
        focused: false
      })
      expect(group).toHaveBeenCalledWith({
        tabIds: [300, 301],
        createProperties: { windowId: 55 }
      })
      expect(order).toEqual([
        "winCreate",
        "tabCreate",
        "group",
        "groupUpdate",
        "winFocus"
      ])
    })

    it("returns false and does not close existing tabs when replace receives no valid URLs", async () => {
      const remove = vi.fn()
      vi.stubGlobal("chrome", {
        tabs: {
          query: vi.fn(async () => [
            { id: 1, index: 0, url: "https://keep.example.com", pinned: false }
          ]),
          create: vi.fn(),
          remove
        }
      })

      const ok = await openTabsWithMode({
        mode: "replace",
        tabs: [{ title: "Blank", url: "   ", groupId: null }]
      })
      expect(ok).toBe(false)
      expect(remove).not.toHaveBeenCalled()
    })
  })
})
