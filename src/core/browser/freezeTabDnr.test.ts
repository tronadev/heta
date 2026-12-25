import { describe, expect, it, vi } from "vitest"

import {
  createMockDnrApi,
  DNR_RESOURCE_TYPE,
  DNR_RULE_ACTION_TYPE
} from "../../test/chromeMocks"
import {
  applyTabFreezeRule,
  FREEZE_RULE_ID_LIMIT,
  FREEZE_RULE_ID_OFFSET,
  getFreezeRuleId,
  getFreezeSessionRuleIds,
  removeAllFreezeRules,
  removeFreezeRuleIds,
  removeTabFreezeRule
} from "./freezeTabDnr"

describe("freezeTabDnr", () => {
  it("allocates rule IDs inside the 30000-39999 partition", () => {
    for (const tabId of [0, 1, 42, 9999, 10000, 123456, -7]) {
      const ruleId = getFreezeRuleId(tabId)
      expect(ruleId).toBeGreaterThanOrEqual(FREEZE_RULE_ID_OFFSET)
      expect(ruleId).toBeLessThan(FREEZE_RULE_ID_LIMIT)
    }
  })

  it("applies strict Freeze Mode ALLOW + REDIRECT rules using urlFilter instead of regexFilter", async () => {
    const mockDnr = createMockDnrApi()
    vi.stubGlobal("chrome", { declarativeNetRequest: mockDnr.api })

    const ok = await applyTabFreezeRule({
      tabId: 12,
      ruleId: 30024,
      allowRuleId: 30025,
      lockedUrl: "https://example.com/page#section",
      mode: "freeze"
    })
    expect(ok).toBe(true)

    const rules = mockDnr.getSessionRulesSnapshot()
    expect(rules).toHaveLength(2)
    expect(rules).toContainEqual({
      id: 30025,
      priority: 4,
      action: { type: DNR_RULE_ACTION_TYPE.ALLOW },
      condition: {
        urlFilter: "|https://example.com/page|",
        resourceTypes: [DNR_RESOURCE_TYPE.MAIN_FRAME],
        tabIds: [12]
      }
    })
    expect(rules).toContainEqual({
      id: 30024,
      priority: 3,
      action: {
        type: DNR_RULE_ACTION_TYPE.REDIRECT,
        redirect: { url: "https://example.com/page#section" }
      },
      condition: {
        urlFilter: "|http",
        resourceTypes: [DNR_RESOURCE_TYPE.MAIN_FRAME],
        tabIds: [12]
      }
    })
  })

  it("applies Anti-Redirect rule excluding the locked hostname", async () => {
    const mockDnr = createMockDnrApi()
    vi.stubGlobal("chrome", { declarativeNetRequest: mockDnr.api })

    const ok = await applyTabFreezeRule({
      tabId: 12,
      ruleId: 30024,
      allowRuleId: 30025,
      lockedUrl: "https://example.com/page",
      mode: "anti-redirect"
    })
    expect(ok).toBe(true)

    const rules = mockDnr.getSessionRulesSnapshot()
    expect(rules).toHaveLength(1)
    expect(rules[0]).toMatchObject({
      id: 30024,
      priority: 3,
      action: {
        type: DNR_RULE_ACTION_TYPE.REDIRECT,
        redirect: { url: "https://example.com/page" }
      },
      condition: {
        urlFilter: "|http",
        resourceTypes: [DNR_RESOURCE_TYPE.MAIN_FRAME],
        tabIds: [12],
        excludedRequestDomains: ["example.com"]
      }
    })
  })

  it("falls back to string literals when Firefox MV3 omits DNR enum objects", async () => {
    const mockDnr = createMockDnrApi()
    vi.stubGlobal("chrome", {
      declarativeNetRequest: {
        updateSessionRules: mockDnr.api.updateSessionRules,
        getSessionRules: mockDnr.api.getSessionRules
      }
    })

    const ok = await applyTabFreezeRule({
      tabId: 5,
      ruleId: 30010,
      allowRuleId: 30011,
      lockedUrl: "https://firefox.example.com/",
      mode: "freeze"
    })
    expect(ok).toBe(true)

    const rules = mockDnr.getSessionRulesSnapshot()
    expect(rules).toHaveLength(2)
    expect(rules.find((r) => r.id === 30011)?.action.type).toBe("allow")
    expect(rules.find((r) => r.id === 30010)?.action.type).toBe("redirect")
    expect(rules.find((r) => r.id === 30010)?.condition.resourceTypes).toEqual([
      "main_frame"
    ])
  })

  it("falls back to excludedRequestDomains during initial canonical load or when URL has filter chars", async () => {
    const mockDnr = createMockDnrApi()
    vi.stubGlobal("chrome", { declarativeNetRequest: mockDnr.api })

    await applyTabFreezeRule({
      tabId: 7,
      ruleId: 30014,
      allowRuleId: 30015,
      lockedUrl: "https://google.com/",
      mode: "freeze",
      allowSameDomain: true
    })
    expect(mockDnr.getSessionRulesSnapshot()).toHaveLength(1)
    expect(
      mockDnr.getSessionRulesSnapshot()[0]?.condition.excludedRequestDomains
    ).toEqual(["google.com"])

    await applyTabFreezeRule({
      tabId: 8,
      ruleId: 30016,
      allowRuleId: 30017,
      lockedUrl: "https://example.com/search?q=a|b",
      mode: "freeze"
    })
    expect(
      mockDnr.getSessionRulesSnapshot().find((r) => r.id === 30016)?.condition
        .excludedRequestDomains
    ).toEqual(["example.com"])
  })

  it("lists, removes pair, removes specific IDs, and clears only freeze partition rules", async () => {
    const mockDnr = createMockDnrApi(
      [],
      [
        {
          id: 10001,
          action: {
            type: DNR_RULE_ACTION_TYPE.BLOCK as chrome.declarativeNetRequest.RuleActionType
          },
          condition: { urlFilter: "keep.com" }
        },
        {
          id: 30001,
          action: {
            type: DNR_RULE_ACTION_TYPE.BLOCK as chrome.declarativeNetRequest.RuleActionType
          },
          condition: { urlFilter: "|http" }
        },
        {
          id: 30002,
          action: {
            type: DNR_RULE_ACTION_TYPE.BLOCK as chrome.declarativeNetRequest.RuleActionType
          },
          condition: { urlFilter: "|http" }
        },
        {
          id: 30003,
          action: {
            type: DNR_RULE_ACTION_TYPE.ALLOW as chrome.declarativeNetRequest.RuleActionType
          },
          condition: { urlFilter: "|https://x.com|" }
        }
      ]
    )
    vi.stubGlobal("chrome", { declarativeNetRequest: mockDnr.api })

    expect(await getFreezeSessionRuleIds()).toEqual([30001, 30002, 30003])

    await removeTabFreezeRule(30002, 30003)
    expect(mockDnr.getSessionRulesSnapshot().map((r) => r.id)).toEqual([
      10001, 30001
    ])

    await removeFreezeRuleIds([30001])
    expect(mockDnr.getSessionRulesSnapshot().map((r) => r.id)).toEqual([10001])

    await applyTabFreezeRule({
      tabId: 9,
      ruleId: 30018,
      lockedUrl: "https://temp.example.com/",
      mode: "anti-redirect"
    })
    await removeAllFreezeRules()
    expect(mockDnr.getSessionRulesSnapshot().map((r) => r.id)).toEqual([10001])
  })
})
