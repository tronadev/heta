import { describe, expect, it } from "vitest"

import {
  extractDomain,
  extractUrlPath,
  formatDebugMenuTitle,
  isDifferentUrl,
  isUrlText,
  normalizeUrl
} from "./url"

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

  describe("formatDebugMenuTitle", () => {
    it("should format (none) when url is empty or undefined", () => {
      expect(formatDebugMenuTitle("URL", "")).toBe("URL: (none)")
      expect(formatDebugMenuTitle("Selected", null)).toBe("Selected: (none)")
    })

    it("should keep full string if <= 30 characters", () => {
      expect(formatDebugMenuTitle("URL", "https://example.com")).toBe(
        "URL: https://example.com"
      )
    })

    it("should truncate and add ellipsis if > maxLen characters", () => {
      const longUrl = "https://markdownlivepreview.org/#heading"
      const result = formatDebugMenuTitle("URL", longUrl, 30)
      expect(result).toBe("URL: https://markdownlivepreview...")
      expect(result.length).toBeLessThanOrEqual(35) // "URL: " prefix (5) + 30
    })
  })

  describe("extractDomain", () => {
    it("should extract clean domain from full URLs", () => {
      expect(extractDomain("https://www.youtube.com/watch?v=123")).toBe(
        "youtube.com"
      )
      expect(extractDomain("http://sub.domain.org/path/index.html")).toBe(
        "sub.domain.org"
      )
    })

    it("should extract clean domain from domain strings", () => {
      expect(extractDomain("facebook.com")).toBe("facebook.com")
      expect(extractDomain("www.facebook.com")).toBe("facebook.com")
    })

    it("should return empty string for invalid or empty input", () => {
      expect(extractDomain("")).toBe("")
      expect(extractDomain(null)).toBe("")
    })
  })

  describe("extractUrlPath", () => {
    it("should extract hostname and pathname while removing query and hash", () => {
      expect(
        extractUrlPath("https://www.youtube.com/shorts/abc?feature=share#top")
      ).toBe("youtube.com/shorts/abc")
      expect(extractUrlPath("http://sub.domain.org/path/subpath/")).toBe(
        "sub.domain.org/path/subpath"
      )
    })

    it("should return domain if pathname is root or empty", () => {
      expect(extractUrlPath("https://youtube.com/")).toBe("youtube.com")
      expect(extractUrlPath("https://youtube.com")).toBe("youtube.com")
      expect(extractUrlPath("youtube.com")).toBe("youtube.com")
    })

    it("should return empty string for empty input", () => {
      expect(extractUrlPath("")).toBe("")
      expect(extractUrlPath(null)).toBe("")
    })
  })
})

