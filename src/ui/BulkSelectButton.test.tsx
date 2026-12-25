// @vitest-environment happy-dom
import { act, fireEvent, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { BulkSelectButton } from "./BulkSelectButton"

describe("BulkSelectButton", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("shows Select all when partially selected and opens hover popover with Clear and Invert options", () => {
    const onSelectAll = vi.fn()
    const onClearSelection = vi.fn()
    const onInvertSelection = vi.fn()

    render(
      <BulkSelectButton
        onClearSelection={onClearSelection}
        onInvertSelection={onInvertSelection}
        onSelectAll={onSelectAll}
        selectedCount={1}
        totalCount={3}
      />
    )

    const mainButton = screen.getByTitle("Select all")
    expect(mainButton).toBeInTheDocument()
    expect(screen.queryByTitle("Clear selection")).not.toBeInTheDocument()

    // Hover opens after delay
    const wrapper = mainButton.parentElement as HTMLElement
    fireEvent.mouseEnter(wrapper)
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(150)
    })

    const clearItem = screen.getByRole("menuitem", { name: "Clear selection" })
    const invertItem = screen.getByRole("menuitem", {
      name: "Invert selection"
    })
    expect(clearItem).not.toBeDisabled()
    expect(invertItem).not.toBeDisabled()

    fireEvent.click(invertItem)
    expect(onInvertSelection).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()

    // Re-open and trigger alternate option
    fireEvent.mouseEnter(wrapper)
    act(() => {
      vi.advanceTimersByTime(150)
    })
    fireEvent.click(screen.getByRole("menuitem", { name: "Clear selection" }))
    expect(onClearSelection).toHaveBeenCalledTimes(1)
  })

  it("shows Clear selection when all items are selected and disables Select all in popover", () => {
    const onClearSelection = vi.fn()

    render(
      <BulkSelectButton
        onClearSelection={onClearSelection}
        onInvertSelection={vi.fn()}
        onSelectAll={vi.fn()}
        selectedCount={3}
        totalCount={3}
      />
    )

    const mainButton = screen.getByTitle("Clear selection")
    expect(mainButton).toBeInTheDocument()
    expect(screen.queryByTitle("Select all")).not.toBeInTheDocument()

    fireEvent.mouseEnter(mainButton.parentElement as HTMLElement)
    act(() => {
      vi.advanceTimersByTime(150)
    })

    expect(
      screen.getByRole("menuitem", { name: "Select all" })
    ).toBeDisabled()
    expect(
      screen.getByRole("menuitem", { name: "Invert selection" })
    ).not.toBeDisabled()

    fireEvent.click(mainButton)
    expect(onClearSelection).toHaveBeenCalledTimes(1)
  })

  it("disables Select all in popover when none selected and never opens when empty", () => {
    const { rerender } = render(
      <BulkSelectButton
        onClearSelection={vi.fn()}
        onInvertSelection={vi.fn()}
        onSelectAll={vi.fn()}
        selectedCount={0}
        totalCount={2}
      />
    )

    const mainButton = screen.getByTitle("Select all")
    fireEvent.mouseEnter(mainButton.parentElement as HTMLElement)
    act(() => {
      vi.advanceTimersByTime(150)
    })

    expect(
      screen.getByRole("menuitem", { name: "Clear selection" })
    ).toBeDisabled()

    rerender(
      <BulkSelectButton
        onClearSelection={vi.fn()}
        onInvertSelection={vi.fn()}
        onSelectAll={vi.fn()}
        selectedCount={0}
        totalCount={0}
      />
    )

    const emptyButton = screen.getByTitle("Select all")
    expect(emptyButton).toBeDisabled()
    fireEvent.mouseEnter(emptyButton.parentElement as HTMLElement)
    act(() => {
      vi.advanceTimersByTime(200)
    })
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
  })
})
