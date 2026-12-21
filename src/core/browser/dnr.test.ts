import { describe, expect, it, vi } from "vitest"

import { createMockDnrApi, DNR_RESOURCE_TYPE, DNR_RULE_ACTION_TYPE } from "../../test/chromeMocks"
import {
  applyBlockRules,
  applyRedirectRules,
  buildMainFrameRegexFilter,
  buildRedirectPreservePathConfig,
  findMatchingRedirectRule
} from "./dnr"

describe("dnr", () => {
  describe("applyBlockRules", () => {
    it("returns failure when declarativeNetRequest API is unavailable", async () => {
      vi.stubGlobal("chrome", {})
      const result = await applyBlockRules([
        { id: "1", domain: "example.com", modifiedAt: "2026-01-01T00:00:00.000Z" }
      ])
      expect(result.success).toBe(false)
    })

    it("creates main_frame redirect and sub-resource block rules in 10000-19999 and clears legacy IDs", async () => {
      const mockDnr = createMockDnrApi([
        {
          id: 42,
          action: { type: DNR_RULE_ACTION_TYPE.BLOCK as chrome.declarativeNetRequest.RuleActionType },
          condition: { urlFilter: "legacy.com" }
        },
        {
          id: 10001,
          action: { type: DNR_RULE_ACTION_TYPE.BLOCK as chrome.declarativeNetRequest.RuleActionType },
          condition: { urlFilter: "old.com" }
        },
        {
          id: 20001,
          action: { type: DNR_RULE_ACTION_TYPE.BLOCK as chrome.declarativeNetRequest.RuleActionType },
          condition: { urlFilter: "redirect-keep.com" }
        }
      ])
      vi.stubGlobal("chrome", { declarativeNetRequest: mockDnr.api })

      const result = await applyBlockRules([
        {
          id: "1",
          domain: "example.com",
          enabled: true,
          modifiedAt: "2026-01-01T00:00:00.000Z"
        },
        {
          id: "2",
          domain: "disabled.com",
          enabled: false,
          modifiedAt: "2026-01-01T00:00:00.000Z"
        },
        {
          id: "3",
          domain: "youtube.com/shorts",
          enabled: true,
          modifiedAt: "2026-01-01T00:00:00.000Z"
        },
        {
          id: "4",
          domain: "*://ads.test/*",
          enabled: true,
          modifiedAt: "2026-01-01T00:00:00.000Z"
        }
      ])

      expect(result.success).toBe(true)
      expect(result.message).toContain("3 active block rule(s)")

      const rules = mockDnr.getDynamicRulesSnapshot()
      // Redirect rule 20001 must remain untouched
      expect(rules.some((r) => r.id === 20001)).toBe(true)
      // Legacy rule 42 and old block rule 10001 must be removed
      expect(rules.some((r) => r.id === 42)).toBe(false)
      expect(rules.some((r) => r.id === 10001 && r.condition.urlFilter === "old.com")).toBe(false)

      const blockRules = rules.filter((r) => r.id >= 10000 && r.id < 20000)
      const mainFrameRules = blockRules.filter(
        (r) => r.condition.resourceTypes?.includes(DNR_RESOURCE_TYPE.MAIN_FRAME as chrome.declarativeNetRequest.ResourceType)
      )
      expect(mainFrameRules.every((r) => r.action.type === DNR_RULE_ACTION_TYPE.REDIRECT)).toBe(true)
      expect(
        mainFrameRules.every((r) =>
          r.action.redirect?.extensionPath?.startsWith("/blocked.html?url=")
        )
      ).toBe(true)

      const subRules = blockRules.filter(
        (r) => !r.condition.resourceTypes?.includes(DNR_RESOURCE_TYPE.MAIN_FRAME as chrome.declarativeNetRequest.ResourceType)
      )
      expect(subRules.length).toBeGreaterThan(0)
      expect(subRules.every((r) => r.action.type === DNR_RULE_ACTION_TYPE.BLOCK)).toBe(true)

      // Sequential ID packing starts cleanly at 10000 with no gaps
      const sortedIds = blockRules.map((r) => r.id).sort((a, b) => a - b)
      expect(sortedIds[0]).toBe(10000)
      expect(sortedIds[sortedIds.length - 1]).toBe(10000 + blockRules.length - 1)
    })

    it("uses regexFilter + regexSubstitution to preserve full URLs when runtime.getURL is available", async () => {
      const mockDnr = createMockDnrApi([])
      vi.stubGlobal("chrome", {
        declarativeNetRequest: mockDnr.api,
        runtime: {
          getURL: (path: string) => `chrome-extension://test-ext/${path}`
        }
      })

      const result = await applyBlockRules([
        {
          id: "1",
          domain: "abc.com",
          enabled: true,
          modifiedAt: "2026-01-01T00:00:00.000Z"
        },
        {
          id: "2",
          domain: "youtube.com/shorts",
          enabled: true,
          modifiedAt: "2026-01-01T00:00:00.000Z"
        },
        {
          id: "3",
          domain: "*://127.0.0.1:*/blocked-target*",
          enabled: true,
          modifiedAt: "2026-01-01T00:00:00.000Z"
        }
      ])

      expect(result.success).toBe(true)
      const rules = mockDnr.getDynamicRulesSnapshot()
      const mainFrameRules = rules.filter((r) =>
        r.condition.resourceTypes?.includes(
          DNR_RESOURCE_TYPE.MAIN_FRAME as chrome.declarativeNetRequest.ResourceType
        )
      )

      expect(mainFrameRules).toHaveLength(3)
      expect(mainFrameRules[0]?.action.redirect?.regexSubstitution).toBe(
        "chrome-extension://test-ext/blocked.html?rule=abc.com&url=\\0"
      )
      expect(mainFrameRules[0]?.condition.isUrlFilterCaseSensitive).toBe(false)

      const domainRegex = new RegExp(
        buildMainFrameRegexFilter("abc.com") as string,
        "i"
      )
      expect(domainRegex.test("https://abc.com/browse?page=10")).toBe(true)
      expect(domainRegex.test("https://www.abc.com/browse?page=10")).toBe(true)
      expect(domainRegex.test("https://notabc.com/browse")).toBe(false)
      expect(domainRegex.test("https://abc.com.evil.com/")).toBe(false)

      const pathRegex = new RegExp(
        buildMainFrameRegexFilter("youtube.com/shorts") as string,
        "i"
      )
      expect(pathRegex.test("https://www.youtube.com/shorts/xyz?a=1")).toBe(true)
      expect(pathRegex.test("https://youtube.com/watch?v=1")).toBe(false)

      const wildcardRegex = new RegExp(
        buildMainFrameRegexFilter("*://127.0.0.1:*/blocked-target*") as string,
        "i"
      )
      expect(wildcardRegex.test("http://127.0.0.1:41234/blocked-target")).toBe(
        true
      )
    })

    it("clears all block rules when no active domains remain", async () => {
      const mockDnr = createMockDnrApi([
        {
          id: 10005,
          action: { type: DNR_RULE_ACTION_TYPE.BLOCK as chrome.declarativeNetRequest.RuleActionType },
          condition: { urlFilter: "example.com" }
        }
      ])
      vi.stubGlobal("chrome", { declarativeNetRequest: mockDnr.api })

      const result = await applyBlockRules([
        { id: "1", domain: "example.com", enabled: false, modifiedAt: "2026-01-01T00:00:00.000Z" }
      ])
      expect(result.success).toBe(true)
      expect(result.message).toBe("All block rules cleared.")
      expect(mockDnr.getDynamicRulesSnapshot()).toEqual([])
    })
  })

  describe("applyRedirectRules", () => {
    it("creates redirect rules in 20000-29999, removes legacy >= 100000, and preserves block rules", async () => {
      const mockDnr = createMockDnrApi([
        {
          id: 10001,
          action: { type: DNR_RULE_ACTION_TYPE.BLOCK as chrome.declarativeNetRequest.RuleActionType },
          condition: { urlFilter: "keep-block.com" }
        },
        {
          id: 100001,
          action: { type: DNR_RULE_ACTION_TYPE.BLOCK as chrome.declarativeNetRequest.RuleActionType },
          condition: { urlFilter: "legacy-redirect.com" }
        }
      ])
      vi.stubGlobal("chrome", { declarativeNetRequest: mockDnr.api })

      const result = await applyRedirectRules([
        {
          id: "r1",
          fromUrl: "old.example.com",
          toUrl: "https://new.example.com",
          enabled: true,
          modifiedAt: "2026-01-01T00:00:00.000Z"
        },
        {
          id: "r2",
          fromUrl: "*://wildcard.test/*",
          toUrl: "https://target.test",
          enabled: true,
          modifiedAt: "2026-01-01T00:00:00.000Z"
        },
        {
          id: "r3",
          fromUrl: "disabled.test",
          toUrl: "https://ignored.test",
          enabled: false,
          modifiedAt: "2026-01-01T00:00:00.000Z"
        }
      ])

      expect(result.success).toBe(true)
      const rules = mockDnr.getDynamicRulesSnapshot()
      expect(rules.some((r) => r.id === 10001)).toBe(true)
      expect(rules.some((r) => r.id === 100001)).toBe(false)

      const redirects = rules.filter((r) => r.id >= 20000 && r.id < 30000)
      expect(redirects).toHaveLength(2)
      expect(redirects[0]?.condition.urlFilter).toBe("*old.example.com*")
      expect(redirects[1]?.condition.urlFilter).toBe("*://wildcard.test/*")
    })

    it("clears redirect rules when list is empty", async () => {
      const mockDnr = createMockDnrApi([
        {
          id: 20001,
          action: { type: DNR_RULE_ACTION_TYPE.BLOCK as chrome.declarativeNetRequest.RuleActionType },
          condition: { urlFilter: "*a.com*" }
        }
      ])
      vi.stubGlobal("chrome", { declarativeNetRequest: mockDnr.api })

      const result = await applyRedirectRules([])
      expect(result.success).toBe(true)
      expect(result.message).toBe("All redirect rules cleared.")
      expect(mockDnr.getDynamicRulesSnapshot()).toEqual([])
    })

    it("uses regexFilter + regexSubstitution on main_frame when preservePath is enabled", async () => {
      const mockDnr = createMockDnrApi([])
      vi.stubGlobal("chrome", { declarativeNetRequest: mockDnr.api })

      const rules = [
        {
          id: "p1",
          fromUrl: "old.reddit.com",
          toUrl: "https://www.reddit.com/",
          preservePath: true,
          enabled: true,
          modifiedAt: "2026-01-01T00:00:00.000Z"
        },
        {
          id: "p2",
          fromUrl: "*.legacy.org",
          toUrl: "https://modern.org/app",
          preservePath: true,
          enabled: true,
          modifiedAt: "2026-01-01T00:00:00.000Z"
        }
      ]

      const result = await applyRedirectRules(rules)
      expect(result.success).toBe(true)

      const applied = mockDnr.getDynamicRulesSnapshot()
      expect(applied).toHaveLength(2)
      expect(applied[0]?.action.redirect?.regexSubstitution).toBe(
        "https://www.reddit.com\\1"
      )
      expect(applied[0]?.condition.resourceTypes).toEqual([
        DNR_RESOURCE_TYPE.MAIN_FRAME
      ])
      expect(applied[0]?.condition.isUrlFilterCaseSensitive).toBe(false)

      const config = buildRedirectPreservePathConfig(rules[0])
      expect(config).not.toBeNull()
      const regex = new RegExp(config!.regexFilter, "i")
      expect(
        "https://old.reddit.com/r/programming?sort=top#comments".replace(
          regex,
          config!.regexSubstitution.replace("\\1", "$1")
        )
      ).toBe("https://www.reddit.com/r/programming?sort=top#comments")
      expect(
        "https://old.reddit.com".replace(
          regex,
          config!.regexSubstitution.replace("\\1", "$1")
        )
      ).toBe("https://www.reddit.com")

      expect(
        findMatchingRedirectRule(
          "https://old.reddit.com/r/programming",
          rules
        )?.id
      ).toBe("p1")
      expect(
        findMatchingRedirectRule("https://sub.legacy.org/docs", rules)?.id
      ).toBe("p2")
      expect(
        findMatchingRedirectRule("https://unrelated.example.com", rules)
      ).toBeNull()
    })
  })
})
