import { describe, expect, it, vi } from "vitest"

vi.mock("../../core/browser/dnr", () => ({
  applyBlockRules: vi.fn().mockResolvedValue(undefined)
}))

vi.mock("../../core/storage/stateStore", () => ({
  getCurrentState: vi.fn().mockResolvedValue({ blockedDomains: [] }),
  saveCurrentState: vi.fn().mockResolvedValue(undefined)
}))

import { applyBlockRules } from "../../core/browser/dnr"
import {
  deleteMultipleBlockedDomains,
  normalizeDomainOrUrl,
  setMultipleBlockedDomainsEnabled,
  validateDomain
} from "./blockSiteService"

describe("blockSiteService", () => {
  describe("normalizeDomainOrUrl", () => {
    it("should preserve full URL including query params and path", () => {
      expect(
        normalizeDomainOrUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ")
      ).toBe("youtube.com/watch?v=dQw4w9WgXcQ")
      expect(
        normalizeDomainOrUrl("https://facebook.com/reel/12345?s=share")
      ).toBe("facebook.com/reel/12345?s=share")
    })

    it("should normalize plain domains and strip www and protocols", () => {
      expect(normalizeDomainOrUrl("https://www.google.com")).toBe("google.com")
      expect(normalizeDomainOrUrl("http://example.com/")).toBe("example.com")
      expect(normalizeDomainOrUrl("www.facebook.com")).toBe("facebook.com")
      expect(normalizeDomainOrUrl("badsite.com")).toBe("badsite.com")
    })

    it("should preserve path when protocol is omitted", () => {
      expect(normalizeDomainOrUrl("youtube.com/shorts/abc")).toBe(
        "youtube.com/shorts/abc"
      )
    })

    it("should preserve wildcard scheme patterns for DNR", () => {
      expect(normalizeDomainOrUrl("*://Example.com:*/ads/*")).toBe(
        "*://example.com:*/ads/*"
      )
    })
  })

  describe("validateDomain", () => {
    it("should validate URLs with query parameters", () => {
      const result = validateDomain(
        "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        []
      )
      expect(result.valid).toBe(true)
      expect(result.domain).toBe("youtube.com/watch?v=dQw4w9WgXcQ")
    })

    it("should validate plain domain names", () => {
      const result = validateDomain("facebook.com", [])
      expect(result.valid).toBe(true)
      expect(result.domain).toBe("facebook.com")
    })

    it("should validate wildcard scheme patterns", () => {
      const result = validateDomain("*://127.0.0.1:*/blocked-target*", [])
      expect(result.valid).toBe(true)
      expect(result.domain).toBe("*://127.0.0.1:*/blocked-target*")
    })

    it("should reject duplicates", () => {
      const result = validateDomain("youtube.com/watch?v=dQw4w9WgXcQ", [
        {
          id: "1",
          domain: "youtube.com/watch?v=dQw4w9WgXcQ",
          modifiedAt: "2026-01-01"
        }
      ])
      expect(result.valid).toBe(false)
      expect(result.error).toContain("already blocked")
    })
  })

  describe("deleteMultipleBlockedDomains", () => {
    it("removes only selected domains in a single DNR apply call", async () => {
      vi.mocked(applyBlockRules).mockClear()
      const current = [
        { id: "1", domain: "a.com", modifiedAt: "2026-01-01" },
        { id: "2", domain: "b.com", modifiedAt: "2026-01-01" },
        { id: "3", domain: "c.com", modifiedAt: "2026-01-01" }
      ]

      const res = await deleteMultipleBlockedDomains(["1", "3"], current)
      expect(res.removedCount).toBe(2)
      expect(res.list.map((item) => item.id)).toEqual(["2"])
      expect(applyBlockRules).toHaveBeenCalledTimes(1)
      expect(applyBlockRules).toHaveBeenCalledWith(res.list)
    })
  })

  describe("setMultipleBlockedDomainsEnabled", () => {
    it("toggles only matching items whose state changes in a single DNR apply call", async () => {
      vi.mocked(applyBlockRules).mockClear()
      const current = [
        { id: "1", domain: "a.com", modifiedAt: "2026-01-01", enabled: true },
        { id: "2", domain: "b.com", modifiedAt: "2026-01-01", enabled: false },
        { id: "3", domain: "c.com", modifiedAt: "2026-01-01" }
      ]

      const disableRes = await setMultipleBlockedDomainsEnabled(
        ["1", "2"],
        false,
        current
      )
      expect(disableRes.updatedCount).toBe(1)
      expect(disableRes.list.map((item) => item.enabled)).toEqual([
        false,
        false,
        undefined
      ])
      expect(applyBlockRules).toHaveBeenCalledTimes(1)

      // Calling again with same state skips DNR apply
      vi.mocked(applyBlockRules).mockClear()
      const noopRes = await setMultipleBlockedDomainsEnabled(
        ["1", "2"],
        false,
        disableRes.list
      )
      expect(noopRes.updatedCount).toBe(0)
      expect(applyBlockRules).not.toHaveBeenCalled()

      // Re-enable selected
      const enableRes = await setMultipleBlockedDomainsEnabled(
        ["1", "2"],
        true,
        disableRes.list
      )
      expect(enableRes.updatedCount).toBe(2)
      expect(enableRes.list.map((item) => item.enabled)).toEqual([
        true,
        true,
        undefined
      ])
      expect(applyBlockRules).toHaveBeenCalledTimes(1)
    })
  })
})
