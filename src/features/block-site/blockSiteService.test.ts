import { describe, expect, it } from "vitest"

import {
  normalizeDomainOrUrl,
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
})
