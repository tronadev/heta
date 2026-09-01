import { describe, expect, it } from "vitest"

import { isDifferentUrl, isUrlText, normalizeUrl } from "./url"

describe("url utils", () => {
  describe("isUrlText", () => {
    it("should accept valid http and https URLs", () => {
      expect(isUrlText("https://openclipart.org/#google_vignette")).toBe(true)
      expect(isUrlText("http://localhost:3000/dashboard")).toBe(true)
      expect(isUrlText("https://sub.domain.com/path?query=1#hash")).toBe(true)
    })

    it("should accept valid domain-like strings without protocol", () => {
      expect(isUrlText("openclipart.org")).toBe(true)
      expect(isUrlText("google.com/search?q=test")).toBe(true)
      expect(isUrlText("sub.example.co.uk/page")).toBe(true)
    })

    it("should reject plain non-URL words and sentences", () => {
      expect(isUrlText("cascading context menu")).toBe(false)
      expect(isUrlText("hello world")).toBe(false)
      expect(isUrlText("test string with spaces")).toBe(false)
      expect(isUrlText("")).toBe(false)
      expect(isUrlText(null)).toBe(false)
    })
  })

  describe("normalizeUrl", () => {
    it("should preserve existing protocols", () => {
      expect(normalizeUrl("https://example.com")).toBe("https://example.com")
      expect(normalizeUrl("http://example.com")).toBe("http://example.com")
    })

    it("should prepend https:// if protocol is missing", () => {
      expect(normalizeUrl("example.com")).toBe("https://example.com")
    })
  })

  describe("isDifferentUrl", () => {
    it("should detect same URLs with minor formatting variations", () => {
      expect(
        isDifferentUrl("https://example.com/", "https://example.com")
      ).toBe(false)
      expect(
        isDifferentUrl("http://Example.com", "http://example.com/")
      ).toBe(false)
    })

    it("should detect genuinely different URLs", () => {
      expect(
        isDifferentUrl("https://short.link/123", "https://real-site.com/video")
      ).toBe(true)
    })
  })
})
