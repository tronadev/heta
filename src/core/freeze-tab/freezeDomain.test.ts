import { describe, expect, it } from "vitest"

import type { FreezeTabState } from "../types"
import {
  allocateFreezeRuleIds,
  canUseExactUrlFilter,
  FREEZE_RULE_ID_LIMIT,
  FREEZE_RULE_ID_OFFSET,
  FREEZE_RULE_SLOT_COUNT,
  getFreezeRuleId,
  isEquivalentFreezeUrl,
  isRelatedFreezeHost,
  isUserInitiatedBrowserTransition,
  normalizeFreezeState,
  normalizeFreezeTargetUrl,
  sortFreezeEntries,
  stripUrlHash
} from "./freezeDomain"

describe("freezeDomain", () => {
  it("normalizes valid http/https URLs and rejects invalid or dangerous schemes", () => {
    expect(normalizeFreezeTargetUrl("example.com")).toBe("https://example.com/")
    expect(normalizeFreezeTargetUrl("https://Example.COM/path?a=1#h")).toBe(
      "https://example.com/path?a=1#h"
    )
    expect(normalizeFreezeTargetUrl("http://sub.site.org:8080/x")).toBe(
      "http://sub.site.org:8080/x"
    )
    expect(normalizeFreezeTargetUrl("//cdn.example.com/a")).toBe(
      "https://cdn.example.com/a"
    )

    expect(normalizeFreezeTargetUrl("")).toBeNull()
    expect(normalizeFreezeTargetUrl("   ")).toBeNull()
    expect(normalizeFreezeTargetUrl("javascript:alert(1)")).toBeNull()
    expect(normalizeFreezeTargetUrl("data:text/html,hi")).toBeNull()
    expect(normalizeFreezeTargetUrl("chrome://extensions")).toBeNull()
    expect(normalizeFreezeTargetUrl("not a url")).toBeNull()
  })

  it("strips hashes and checks URL equivalence properly", () => {
    expect(stripUrlHash("https://example.com/a?x=1#section")).toBe(
      "https://example.com/a?x=1"
    )
    expect(
      isEquivalentFreezeUrl(
        "https://EXAMPLE.COM#top",
        "https://example.com/#bottom"
      )
    ).toBe(true)
    expect(
      isEquivalentFreezeUrl(
        "https://example.com/page?a=1",
        "https://example.com/page?a=2"
      )
    ).toBe(false)
    expect(isEquivalentFreezeUrl("javascript:void(0)", "https://a.com")).toBe(
      false
    )
  })

  it("identifies related hosts for canonical redirects and rejects unrelated domains", () => {
    expect(
      isRelatedFreezeHost("https://google.com/", "https://www.google.com/")
    ).toBe(true)
    expect(
      isRelatedFreezeHost("https://example.com/", "https://m.example.com/home")
    ).toBe(true)
    expect(
      isRelatedFreezeHost("https://sub.example.com/", "https://example.com/")
    ).toBe(true)
    expect(
      isRelatedFreezeHost("https://site.com/", "https://ad-network.xyz/pop")
    ).toBe(false)
    expect(
      isRelatedFreezeHost("https://example.com/", "https://notexample.com/")
    ).toBe(false)
    expect(isRelatedFreezeHost("javascript:void(0)", "https://a.com")).toBe(
      false
    )
  })

  it("allocates collision-free 2-ID slots in 30000-39999 using linear probing", () => {
    const tabA = 42
    const tabB = 42 + FREEZE_RULE_SLOT_COUNT

    const baseId = getFreezeRuleId(tabA)
    expect(baseId).toBe(getFreezeRuleId(tabB))
    expect(baseId).toBeGreaterThanOrEqual(FREEZE_RULE_ID_OFFSET)
    expect(baseId + 1).toBeLessThan(FREEZE_RULE_ID_LIMIT)

    const existing: FreezeTabState = {
      [String(tabA)]: {
        tabId: tabA,
        lockedUrl: "https://a.example.com/",
        mode: "freeze",
        ruleId: baseId,
        allowRuleId: baseId + 1,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    }

    // Reuses existing slot for the same tab
    expect(allocateFreezeRuleIds(tabA, existing)).toEqual({
      ruleId: baseId,
      allowRuleId: baseId + 1
    })

    // Probes next free slot when another tab collides modulo slot count
    const allocatedB = allocateFreezeRuleIds(tabB, existing)
    expect(allocatedB.ruleId).not.toBe(baseId)
    expect(allocatedB.allowRuleId).toBe(allocatedB.ruleId + 1)
    expect(allocatedB.ruleId).toBeGreaterThanOrEqual(FREEZE_RULE_ID_OFFSET)
    expect(allocatedB.allowRuleId).toBeLessThan(FREEZE_RULE_ID_LIMIT)
  })

  it("validates exact urlFilter safety", () => {
    expect(canUseExactUrlFilter("https://example.com/page?a=1#frag")).toBe(true)
    expect(canUseExactUrlFilter("https://example.com/search?q=a|b")).toBe(false)
    expect(canUseExactUrlFilter("https://example.com/^bad")).toBe(false)
    expect(canUseExactUrlFilter("https://example.com/*")).toBe(false)
  })

  it("sorts freeze entries newest-first with NaN-safe timestamps", () => {
    const sorted = sortFreezeEntries([
      {
        tabId: 1,
        lockedUrl: "https://bad-date.com/",
        mode: "freeze",
        ruleId: 30002,
        createdAt: "invalid"
      },
      {
        tabId: 2,
        lockedUrl: "https://newer.com/",
        mode: "freeze",
        ruleId: 30004,
        createdAt: "2026-06-01T00:00:00.000Z"
      },
      {
        tabId: 3,
        lockedUrl: "https://older.com/",
        mode: "anti-redirect",
        ruleId: 30006,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    ])

    expect(sorted.map((e) => e.tabId)).toEqual([2, 3, 1])
  })

  it("normalizes raw freeze state and filters corrupt entries", () => {
    const normalized = normalizeFreezeState({
      "10": {
        tabId: 10,
        lockedUrl: "example.com",
        mode: "freeze",
        ruleId: 30020,
        allowRuleId: 30021,
        createdAt: "2026-01-01T00:00:00.000Z"
      },
      "11": {
        tabId: 11,
        lockedUrl: "javascript:alert(1)",
        mode: "freeze",
        ruleId: 30022
      },
      "12": {
        tabId: 12,
        lockedUrl: "https://bad-mode.com",
        mode: "unknown",
        ruleId: 30024
      },
      bad: "not-an-object"
    })

    expect(Object.keys(normalized)).toEqual(["10"])
    expect(normalized["10"]?.lockedUrl).toBe("https://example.com/")
  })

  it("recognizes user-initiated browser transitions and excludes reload", () => {
    expect(isUserInitiatedBrowserTransition("typed")).toBe(true)
    expect(isUserInitiatedBrowserTransition("auto_bookmark")).toBe(true)
    expect(isUserInitiatedBrowserTransition("link", ["from_address_bar"])).toBe(
      true
    )
    expect(isUserInitiatedBrowserTransition("link", ["forward_back"])).toBe(
      true
    )

    expect(isUserInitiatedBrowserTransition("reload")).toBe(false)
    expect(isUserInitiatedBrowserTransition("link")).toBe(false)
    expect(isUserInitiatedBrowserTransition("auto_subframe")).toBe(false)
  })
})
