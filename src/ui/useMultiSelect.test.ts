// @vitest-environment happy-dom
import { act, renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"

import { useMultiSelect } from "./useMultiSelect"

describe("useMultiSelect", () => {
  it("toggles individual items and computes selection flags", () => {
    const { result } = renderHook(() =>
      useMultiSelect({ itemIds: ["a", "b", "c"] })
    )

    expect(result.current.hasSelection).toBe(false)
    expect(result.current.allVisibleSelected).toBe(false)
    expect(result.current.someVisibleSelected).toBe(false)

    act(() => result.current.toggleOne("a", true))
    expect(result.current.isSelected("a")).toBe(true)
    expect(result.current.selectedVisibleCount).toBe(1)
    expect(result.current.someVisibleSelected).toBe(true)
    expect(result.current.allVisibleSelected).toBe(false)

    act(() => result.current.toggleOne("a"))
    expect(result.current.isSelected("a")).toBe(false)
    expect(result.current.hasSelection).toBe(false)
  })

  it("scopes selectAllVisible, clearVisible, and invertVisible to visibleIds while preserving hidden selections", () => {
    const { result, rerender } = renderHook(
      ({ visibleIds }: { visibleIds: string[] }) =>
        useMultiSelect({
          itemIds: ["a", "b", "c", "d"],
          visibleIds,
          initialSelectedIds: ["a", "d"]
        }),
      { initialProps: { visibleIds: ["a", "b", "c"] } }
    )

    expect(result.current.selectedVisibleIds).toEqual(["a"])
    expect(result.current.totalVisibleCount).toBe(3)

    // Invert only visible items ["a", "b", "c"]: "a" off, "b"/"c" on, hidden "d" preserved
    act(() => result.current.invertVisible())
    expect(result.current.selectedVisibleIds).toEqual(["b", "c"])
    expect(result.current.isSelected("d")).toBe(true)

    // Select all visible
    act(() => result.current.selectAllVisible())
    expect(result.current.allVisibleSelected).toBe(true)
    expect(result.current.selectedVisibleIds).toEqual(["a", "b", "c"])

    // Clear only visible; hidden "d" remains selected
    act(() => result.current.clearVisible())
    expect(result.current.selectedVisibleCount).toBe(0)
    expect(result.current.isSelected("d")).toBe(true)

    rerender({ visibleIds: ["d"] })
    expect(result.current.selectedVisibleIds).toEqual(["d"])
    expect(result.current.allVisibleSelected).toBe(true)
  })

  it("prunes stale IDs when itemIds shrinks and supports replaceSelection / clearAll", () => {
    const { result, rerender } = renderHook(
      ({ itemIds }: { itemIds: number[] }) => useMultiSelect({ itemIds }),
      { initialProps: { itemIds: [1, 2, 3] } }
    )

    act(() => result.current.replaceSelection([1, 2, 3]))
    expect(result.current.selectedIds.size).toBe(3)

    rerender({ itemIds: [1, 3] })
    expect(Array.from(result.current.selectedIds)).toEqual([1, 3])
    expect(result.current.allVisibleSelected).toBe(true)

    act(() => result.current.clearAll())
    expect(result.current.hasSelection).toBe(false)
  })
})
