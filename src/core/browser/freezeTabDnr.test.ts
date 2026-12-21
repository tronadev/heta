import { describe, expect, it, vi } from "vitest"

import {
  createMockActionApi,
  createMockDnrApi,
  DNR_RESOURCE_TYPE,
  DNR_RULE_ACTION_TYPE
} from "../../test/chromeMocks"
import { getFreezeTabState } from "../storage/stateStore"
import {
  applyTabFreezeRule,
  FREEZE_RULE_ID_LIMIT,
  FREEZE_RULE_ID_OFFSET,
  getFreezeRuleId,
  openProtectedTab,
  protectCurrentTab,
  removeAllFreezeRules,
  removeTabFreezeRule,
  unprotectTab
} from "./freezeTabDnr"

describe("freezeTabDnr", () => {
  it("allocates rule IDs inside the 30000-39999 partition", () => {
    for (const tabId of [0, 1, 42, 9999, 10000, 123456, -7]) {
      const ruleId = getFreezeRuleId(tabId)
      expect(ruleId).toBeGreaterThanOrEqual(FREEZE_RULE_ID_OFFSET)
      expect(ruleId).toBeLessThan(FREEZE_RULE_ID_LIMIT)
    }
  })

  it("applies session redirect rule excluding the locked hostname", async () => {
    const mockDnr = createMockDnrApi()
    vi.stubGlobal("chrome", { declarativeNetRequest: mockDnr.api })

    const ok = await applyTabFreezeRule(12, 30012, "https://example.com/page")
    expect(ok).toBe(true)

    const rules = mockDnr.getSessionRulesSnapshot()
    expect(rules).toHaveLength(1)
    expect(rules[0]).toMatchObject({
      id: 30012,
      priority: 3,
      action: {
        type: DNR_RULE_ACTION_TYPE.REDIRECT,
        redirect: { url: "https://example.com/page" }
      },
      condition: {
        regexFilter: ".*",
        resourceTypes: [DNR_RESOURCE_TYPE.MAIN_FRAME],
        tabIds: [12],
        excludedRequestDomains: ["example.com"]
      }
    })
  })

  it("removes a specific freeze rule and removes only freeze partition rules in removeAllFreezeRules", async () => {
    const mockDnr = createMockDnrApi(
      [],
      [
        {
          id: 10001,
          action: { type: DNR_RULE_ACTION_TYPE.BLOCK as chrome.declarativeNetRequest.RuleActionType },
          condition: { urlFilter: "keep.com" }
        },
        {
          id: 30001,
          action: { type: DNR_RULE_ACTION_TYPE.BLOCK as chrome.declarativeNetRequest.RuleActionType },
          condition: { regexFilter: ".*" }
        },
        {
          id: 30002,
          action: { type: DNR_RULE_ACTION_TYPE.BLOCK as chrome.declarativeNetRequest.RuleActionType },
          condition: { regexFilter: ".*" }
        }
      ]
    )
    vi.stubGlobal("chrome", { declarativeNetRequest: mockDnr.api })

    await removeTabFreezeRule(30001)
    expect(mockDnr.getSessionRulesSnapshot().map((r) => r.id)).toEqual([
      10001, 30002
    ])

    await removeAllFreezeRules()
    expect(mockDnr.getSessionRulesSnapshot().map((r) => r.id)).toEqual([10001])
  })

  it("opens, protects, and unprotects tabs with state, rules, badges, and messaging", async () => {
    const mockDnr = createMockDnrApi()
    const mockAction = createMockActionApi()
    const sendMessage = vi.fn(async () => ({ success: true }))
    const create = vi.fn(async ({ url }: { url: string }) => ({
      id: 55,
      title: "Opened Page",
      url
    }))

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: mockDnr.api,
      action: mockAction.api,
      tabs: { create, sendMessage }
    })

    const opened = await openProtectedTab("example.com/locked", "freeze")
    expect(opened).not.toBeNull()
    expect(opened?.lockedUrl).toBe("https://example.com/locked")
    expect(opened?.tabId).toBe(55)
    expect(mockAction.badges.get(55)).toEqual({ text: "F", color: "#f97316" })
    expect((await getFreezeTabState())["55"]?.mode).toBe("freeze")

    const protectedEntry = await protectCurrentTab(
      77,
      "news.example.com",
      "News",
      "anti-redirect"
    )
    expect(protectedEntry?.lockedUrl).toBe("https://news.example.com")
    expect(mockAction.badges.get(77)).toEqual({ text: "A", color: "#8b5cf6" })
    expect(sendMessage).toHaveBeenCalledWith(77, {
      type: "HETA_SET_FREEZE_STATE",
      mode: "anti-redirect",
      lockedUrl: "https://news.example.com"
    })

    const unprotected = await unprotectTab(77)
    expect(unprotected).toBe(true)
    expect((await getFreezeTabState())["77"]).toBeUndefined()
    expect(mockAction.badges.get(77)?.text).toBe("")
    expect(sendMessage).toHaveBeenLastCalledWith(77, {
      type: "HETA_SET_FREEZE_STATE",
      mode: null,
      lockedUrl: ""
    })
  })
})
