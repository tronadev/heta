import { afterEach, describe, expect, it, vi } from "vitest"

import { openUrls, resolveOpenableUrl } from "./tabsApi"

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
})
