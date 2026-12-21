import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  deserializeStoredValue,
  getFromStorage,
  removeFromStorage,
  saveToStorage,
  subscribeStorageKey
} from "./extensionStorage"
import { STORAGE_KEYS } from "./keys"

type Listener = (
  changes: Record<string, { oldValue?: unknown; newValue?: unknown }>,
  areaName: string
) => void

const createMockStorage = (
  initialLocal: Record<string, unknown> = {},
  initialSync: Record<string, unknown> = {}
) => {
  const localData: Record<string, unknown> = { ...initialLocal }
  const syncData: Record<string, unknown> = { ...initialSync }
  const listeners = new Set<Listener>()

  const makeArea = (store: Record<string, unknown>, areaName: string) => ({
    get: vi.fn(async (keys: string | string[]) => {
      const list = Array.isArray(keys) ? keys : [keys]
      const out: Record<string, unknown> = {}
      for (const k of list) {
        if (k in store) out[k] = store[k]
      }
      return out
    }),
    set: vi.fn(async (items: Record<string, unknown>) => {
      const changes: Record<string, { oldValue?: unknown; newValue?: unknown }> =
        {}
      for (const [k, v] of Object.entries(items)) {
        changes[k] = { oldValue: store[k], newValue: v }
        store[k] = v
      }
      listeners.forEach((fn) => fn(changes, areaName))
    }),
    remove: vi.fn(async (keys: string | string[]) => {
      const list = Array.isArray(keys) ? keys : [keys]
      const changes: Record<string, { oldValue?: unknown; newValue?: unknown }> =
        {}
      for (const k of list) {
        changes[k] = { oldValue: store[k], newValue: undefined }
        delete store[k]
      }
      listeners.forEach((fn) => fn(changes, areaName))
    })
  })

  return {
    localData,
    syncData,
    chromeStorage: {
      local: makeArea(localData, "local"),
      sync: makeArea(syncData, "sync"),
      onChanged: {
        addListener: vi.fn((fn: Listener) => listeners.add(fn)),
        removeListener: vi.fn((fn: Listener) => listeners.delete(fn))
      }
    }
  }
}

describe("extensionStorage", () => {
  const originalChrome = (globalThis as { chrome?: unknown }).chrome
  const originalBrowser = (globalThis as { browser?: unknown }).browser

  beforeEach(() => {
    delete (globalThis as { browser?: unknown }).browser
  })

  afterEach(() => {
    if (originalChrome === undefined) {
      delete (globalThis as { chrome?: unknown }).chrome
    } else {
      ;(globalThis as { chrome?: unknown }).chrome = originalChrome
    }

    if (originalBrowser === undefined) {
      delete (globalThis as { browser?: unknown }).browser
    } else {
      ;(globalThis as { browser?: unknown }).browser = originalBrowser
    }
  })

  it("deserializes native values, legacy JSON-stringified Plasmo values, and plain strings safely", () => {
    expect(deserializeStoredValue(undefined)).toBeNull()
    expect(deserializeStoredValue(null)).toBeNull()
    expect(deserializeStoredValue({ a: 1 })).toEqual({ a: 1 })
    expect(deserializeStoredValue(true)).toBe(true)
    expect(deserializeStoredValue(JSON.stringify({ a: 2 }))).toEqual({ a: 2 })
    expect(deserializeStoredValue(JSON.stringify([1, 2]))).toEqual([1, 2])
    expect(deserializeStoredValue(JSON.stringify("batch-url"))).toBe(
      "batch-url"
    )
    expect(deserializeStoredValue(JSON.stringify(true))).toBe(true)
    expect(deserializeStoredValue("raw-plain-string")).toBe("raw-plain-string")
  })

  it("saves, reads, and removes values in local storage", async () => {
    const mock = createMockStorage()
    ;(globalThis as { chrome?: unknown }).chrome = {
      storage: mock.chromeStorage
    }

    const saved = await saveToStorage(STORAGE_KEYS.PROFILES, [{ id: "p1" }])
    expect(saved).toBe(true)
    expect(mock.localData[STORAGE_KEYS.PROFILES]).toEqual([{ id: "p1" }])

    const loaded = await getFromStorage<{ id: string }[]>(STORAGE_KEYS.PROFILES)
    expect(loaded).toEqual([{ id: "p1" }])

    const removed = await removeFromStorage(STORAGE_KEYS.PROFILES)
    expect(removed).toBe(true)
    expect(await getFromStorage(STORAGE_KEYS.PROFILES)).toBeNull()
  })

  it("reads legacy JSON-stringified entries from @plasmohq/storage", async () => {
    const mock = createMockStorage({
      [STORAGE_KEYS.INSTANCES]: JSON.stringify([{ id: "i1", name: "Work" }]),
      [STORAGE_KEYS.URL_EDITOR_PINNED]: JSON.stringify(false)
    })
    ;(globalThis as { chrome?: unknown }).chrome = {
      storage: mock.chromeStorage
    }

    expect(
      await getFromStorage<{ id: string; name: string }[]>(
        STORAGE_KEYS.INSTANCES
      )
    ).toEqual([{ id: "i1", name: "Work" }])
    expect(await getFromStorage<boolean>(STORAGE_KEYS.URL_EDITOR_PINNED)).toBe(
      false
    )
  })

  it("falls back to sync storage once for ACTIVE_TAB and CURRENT_STATE and migrates to local", async () => {
    const mock = createMockStorage(
      {},
      {
        [STORAGE_KEYS.ACTIVE_TAB]: JSON.stringify("freeze-tab"),
        [STORAGE_KEYS.CURRENT_STATE]: JSON.stringify({ exportFormat: "json" })
      }
    )
    ;(globalThis as { chrome?: unknown }).chrome = {
      storage: mock.chromeStorage
    }

    expect(await getFromStorage<string>(STORAGE_KEYS.ACTIVE_TAB)).toBe(
      "freeze-tab"
    )
    expect(mock.localData[STORAGE_KEYS.ACTIVE_TAB]).toBe("freeze-tab")

    expect(
      await getFromStorage<{ exportFormat: string }>(STORAGE_KEYS.CURRENT_STATE)
    ).toEqual({ exportFormat: "json" })
    expect(mock.localData[STORAGE_KEYS.CURRENT_STATE]).toEqual({
      exportFormat: "json"
    })
  })

  it("notifies subscribers only for matching local key changes", async () => {
    const mock = createMockStorage()
    ;(globalThis as { chrome?: unknown }).chrome = {
      storage: mock.chromeStorage
    }

    const listener = vi.fn()
    const unsubscribe = subscribeStorageKey<string>(
      STORAGE_KEYS.ACTIVE_TAB,
      listener
    )

    await saveToStorage(STORAGE_KEYS.ACTIVE_TAB, "extractor")
    expect(listener).toHaveBeenCalledWith("extractor", null)

    await saveToStorage(STORAGE_KEYS.ACTIVE_MODE, "workspace")
    expect(listener).toHaveBeenCalledTimes(1)

    await mock.chromeStorage.sync.set({
      [STORAGE_KEYS.ACTIVE_TAB]: "ignored"
    })
    expect(listener).toHaveBeenCalledTimes(1)

    unsubscribe()
    await saveToStorage(STORAGE_KEYS.ACTIVE_TAB, "redirect")
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
