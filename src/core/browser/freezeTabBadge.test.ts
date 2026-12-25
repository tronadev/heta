import { describe, expect, it, vi } from "vitest"

import { createMockActionApi } from "../../test/chromeMocks"
import { saveFreezeTabState } from "../storage/stateStore"
import {
  clearTabFreezeBadge,
  setTabFreezeBadge,
  syncFreezeBadge
} from "./freezeTabBadge"

describe("freezeTabBadge", () => {
  it("sets orange F badge for freeze and violet A badge for anti-redirect", async () => {
    const mockAction = createMockActionApi()
    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      action: mockAction.api
    })

    await setTabFreezeBadge(10, "freeze")
    expect(mockAction.badges.get(10)).toEqual({ text: "F", color: "#f97316" })

    await setTabFreezeBadge(11, "anti-redirect")
    expect(mockAction.badges.get(11)).toEqual({ text: "A", color: "#8b5cf6" })

    await clearTabFreezeBadge(10)
    expect(mockAction.badges.get(10)?.text).toBe("")
  })

  it("syncs badge from persisted freeze state for explicit and active tab", async () => {
    const mockAction = createMockActionApi()
    const query = vi.fn(async () => [{ id: 21 }])
    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      action: mockAction.api,
      tabs: { query }
    })

    await saveFreezeTabState({
      "21": {
        tabId: 21,
        lockedUrl: "https://example.com",
        title: "Example",
        mode: "freeze",
        ruleId: 30021,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    })

    await syncFreezeBadge()
    expect(query).toHaveBeenCalledWith({ active: true, currentWindow: true })
    expect(mockAction.badges.get(21)).toEqual({ text: "F", color: "#f97316" })

    await syncFreezeBadge(99)
    expect(mockAction.badges.get(99)?.text).toBe("")
  })
})
