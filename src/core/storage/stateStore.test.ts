import { describe, expect, it } from "vitest"

import { DEFAULT_CONTEXT_MENU_SETTINGS } from "../types"
import { saveToStorage } from "./extensionStorage"
import { STORAGE_KEYS } from "./keys"
import {
  getActivePopupTab,
  getContextMenuSettings,
  getCurrentState,
  getFreezeTabState,
  getInstances,
  getProfiles,
  getUrlEditorPinned,
  saveUrlEditorPinned
} from "./stateStore"

describe("stateStore", () => {
  it("returns default state and deep-merges partial batchUrl records", async () => {
    const empty = await getCurrentState()
    expect(empty.batchUrl.batchSize).toBe(8)
    expect(empty.blockedDomains).toEqual([])
    expect(empty.redirectRules).toEqual([])

    await saveToStorage(STORAGE_KEYS.CURRENT_STATE, {
      exportFormat: "json",
      batchUrl: { urlPattern: "https://example.com/(*)" }
    })

    const merged = await getCurrentState()
    expect(merged.exportFormat).toBe("json")
    expect(merged.batchUrl.urlPattern).toBe("https://example.com/(*)")
    expect(merged.batchUrl.batchSize).toBe(8)
  })

  it("guards against corrupt non-array/non-object values", async () => {
    await saveToStorage(STORAGE_KEYS.PROFILES, "not-an-array")
    await saveToStorage(STORAGE_KEYS.INSTANCES, { bad: true })
    await saveToStorage(STORAGE_KEYS.FREEZE_TAB_STATE, "corrupt")

    expect(await getProfiles()).toEqual([])
    expect(await getInstances()).toEqual([])
    expect(await getFreezeTabState()).toEqual({})
  })

  it("defaults active tab to batch-url and urlEditorPinned to true", async () => {
    expect(await getActivePopupTab()).toBe("batch-url")
    expect(await getUrlEditorPinned()).toBe(true)

    await saveUrlEditorPinned(false)
    expect(await getUrlEditorPinned()).toBe(false)
  })

  it("merges partial context menu settings with defaults", async () => {
    await saveToStorage(STORAGE_KEYS.CONTEXT_MENU_SETTINGS, {
      instanceSection: "flat"
    })
    const settings = await getContextMenuSettings()
    expect(settings).toEqual({
      ...DEFAULT_CONTEXT_MENU_SETTINGS,
      instanceSection: "flat"
    })
  })
})
