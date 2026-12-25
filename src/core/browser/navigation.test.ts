import { beforeEach, describe, expect, it, vi } from "vitest"

import { APP_TABS } from "../constants/tabs"
import { saveToStorage } from "../storage/extensionStorage"
import { STORAGE_KEYS } from "../storage/keys"
import {
  getActiveMode,
  navigateTo,
  saveActiveMode
} from "./navigation"

vi.mock("../storage/extensionStorage", () => {
  const store: Record<string, unknown> = {}
  return {
    getFromStorage: vi.fn(async (key: string) => store[key] ?? null),
    saveToStorage: vi.fn(async (key: string, value: unknown) => {
      store[key] = value
      return true
    })
  }
})

describe("navigation service", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("should get default active mode as workspace if empty", async () => {
    const mode = await getActiveMode()
    expect(mode).toBe("workspace")
  })

  it("should save and retrieve active mode", async () => {
    await saveActiveMode("active-tab")
    const mode = await getActiveMode()
    expect(mode).toBe("active-tab")
  })

  it("should navigate to a specific tab and automatically infer mode", async () => {
    const res = await navigateTo({ tabId: APP_TABS.FREEZE_TAB })
    expect(res.mode).toBe("active-tab")
    expect(res.tabId).toBe(APP_TABS.FREEZE_TAB)
    expect(saveToStorage).toHaveBeenCalledWith(
      STORAGE_KEYS.ACTIVE_MODE,
      "active-tab"
    )
    expect(saveToStorage).toHaveBeenCalledWith(
      STORAGE_KEYS.ACTIVE_TAB,
      APP_TABS.FREEZE_TAB
    )
  })

  it("should navigate to a mode and default to its primary tab", async () => {
    const res = await navigateTo({ mode: "workspace" })
    expect(res.mode).toBe("workspace")
    expect(res.tabId).toBe(APP_TABS.BATCH_URL)
  })

  it("should persist pendingUrl when provided during navigation", async () => {
    await navigateTo({
      tabId: APP_TABS.FREEZE_TAB,
      pendingUrl: "https://example.com/video"
    })
    expect(saveToStorage).toHaveBeenCalledWith(
      STORAGE_KEYS.PENDING_PROTECTED_URL,
      "https://example.com/video"
    )
  })
})
