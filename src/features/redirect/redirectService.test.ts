import { describe, expect, it } from "vitest"

import {
  createRedirectRule,
  parseBulkRedirectRules,
  removeRedirectRulesByIds,
  setRedirectRulesEnabledByIds,
  validateRedirectRule
} from "./redirectService"

describe("redirectService", () => {
  describe("validateRedirectRule", () => {
    it("normalizes 2-segment target domains to https://www. and preserves 3-segment subdomains", () => {
      const twoSeg = validateRedirectRule("old.com", "new.com", [])
      expect(twoSeg.valid).toBe(true)
      expect(twoSeg.fromUrl).toBe("old.com")
      expect(twoSeg.toUrl).toBe("https://www.new.com")

      const threeSeg = validateRedirectRule("old.com", "docs.new.com/guide", [])
      expect(threeSeg.valid).toBe(true)
      expect(threeSeg.toUrl).toBe("https://docs.new.com/guide")

      const explicitTwoSeg = validateRedirectRule(
        "old.com",
        "https://example.org/path",
        []
      )
      expect(explicitTwoSeg.valid).toBe(true)
      expect(explicitTwoSeg.toUrl).toBe("https://www.example.org/path")
    })

    it("rejects empty, malformed, and duplicate rules while allowing editing self", () => {
      const existing = [createRedirectRule("old.example.com", "https://new.example.com")]

      expect(validateRedirectRule("", "https://new.com", existing).valid).toBe(false)
      expect(validateRedirectRule("old.com", "", existing).valid).toBe(false)
      expect(validateRedirectRule("invalid", "https://new.com", existing).valid).toBe(false)
      expect(validateRedirectRule("bad!domain.com", "https://new.com", existing).valid).toBe(false)
      expect(
        validateRedirectRule("OLD.EXAMPLE.COM", "https://new.com", existing).valid
      ).toBe(false)
      expect(
        validateRedirectRule(
          "OLD.EXAMPLE.COM",
          "https://new.com",
          existing,
          existing[0]?.id
        ).valid
      ).toBe(true)
    })

    it("allows wildcard source patterns", () => {
      const res = validateRedirectRule("*.old.com", "https://www.new.com", [])
      expect(res.valid).toBe(true)
    })
  })

  describe("parseBulkRedirectRules", () => {
    it("parses whitespace-separated lines and skips blanks", () => {
      const parsed = parseBulkRedirectRules(
        "  old.com   https://new.com \n\nfoo.org bar.org/path\n"
      )
      expect(parsed).toEqual([
        { from: "old.com", to: "https://new.com" },
        { from: "foo.org", to: "bar.org/path" }
      ])
    })
  })

  describe("removeRedirectRulesByIds", () => {
    it("removes matching rule IDs without mutating the source array", () => {
      const rules = [
        createRedirectRule("a.com", "https://a.org"),
        createRedirectRule("b.com", "https://b.org"),
        createRedirectRule("c.com", "https://c.org")
      ]

      const res = removeRedirectRulesByIds(rules, [rules[0].id, rules[2].id])
      expect(res.removedCount).toBe(2)
      expect(res.list.map((r) => r.fromUrl)).toEqual(["b.com"])
      expect(rules).toHaveLength(3)
    })
  })

  describe("setRedirectRulesEnabledByIds", () => {
    it("updates only matching rules whose enabled state changes without mutating source", () => {
      const rules = [
        { ...createRedirectRule("a.com", "https://a.org"), enabled: true },
        { ...createRedirectRule("b.com", "https://b.org"), enabled: false },
        createRedirectRule("c.com", "https://c.org")
      ]

      const disableRes = setRedirectRulesEnabledByIds(
        rules,
        [rules[0].id, rules[1].id],
        false
      )
      expect(disableRes.updatedCount).toBe(1)
      expect(disableRes.list.map((r) => r.enabled)).toEqual([
        false,
        false,
        undefined
      ])
      expect(rules[0].enabled).toBe(true)

      const noopRes = setRedirectRulesEnabledByIds(
        disableRes.list,
        [rules[0].id, rules[1].id],
        false
      )
      expect(noopRes.updatedCount).toBe(0)

      const enableRes = setRedirectRulesEnabledByIds(
        disableRes.list,
        [rules[0].id, rules[1].id],
        true
      )
      expect(enableRes.updatedCount).toBe(2)
      expect(enableRes.list.map((r) => r.enabled)).toEqual([
        true,
        true,
        undefined
      ])
    })
  })
})
