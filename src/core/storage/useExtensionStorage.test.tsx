// @vitest-environment happy-dom
import { act, renderHook, waitFor } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { fakeBrowser } from "wxt/testing/fake-browser"

import { STORAGE_KEYS } from "./keys"
import { useExtensionStorage } from "./useExtensionStorage"

describe("useExtensionStorage", () => {
  it("loads default when empty, supports direct and functional updates, and syncs across local storage changes", async () => {
    const { result } = renderHook(() =>
      useExtensionStorage<number>("counter", 1)
    )

    await waitFor(() => {
      expect(result.current[2].isLoading).toBe(false)
    })
    expect(result.current[0]).toBe(1)

    await act(async () => {
      await result.current[1](5)
    })
    expect(result.current[0]).toBe(5)
    expect(await fakeBrowser.storage.local.get("counter")).toEqual({
      counter: 5
    })

    await act(async () => {
      await result.current[1]((prev) => prev + 3)
    })
    expect(result.current[0]).toBe(8)

    // External update on local storage updates hook state
    await act(async () => {
      await fakeBrowser.storage.local.set({ counter: 42 })
    })
    await waitFor(() => {
      expect(result.current[0]).toBe(42)
    })

    // Sync storage change is ignored by hook listener
    await act(async () => {
      await fakeBrowser.storage.sync.set({ counter: 999 })
    })
    expect(result.current[0]).toBe(42)
  })

  it("reads legacy JSON-stringified values from Plasmo storage", async () => {
    await fakeBrowser.storage.local.set({
      [STORAGE_KEYS.ACTIVE_TAB]: JSON.stringify("redirect")
    })

    const { result } = renderHook(() =>
      useExtensionStorage<string>(STORAGE_KEYS.ACTIVE_TAB, "batch-url")
    )

    await waitFor(() => {
      expect(result.current[2].isLoading).toBe(false)
    })
    expect(result.current[0]).toBe("redirect")
  })
})
