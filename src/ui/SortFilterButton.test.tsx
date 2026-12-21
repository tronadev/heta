// @vitest-environment happy-dom
import { act, fireEvent, render, screen } from "@testing-library/react"
import { useState } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  SortFilterButton,
  type FilterOption,
  type SortFilterValue,
  type SortOption
} from "./SortFilterButton"

const SORT_OPTIONS: SortOption<"name" | "date" | "status">[] = [
  {
    id: "name",
    label: "Name",
    defaultDir: "asc",
    ascLabel: "A–Z",
    descLabel: "Z–A"
  },
  {
    id: "date",
    label: "Modified date",
    defaultDir: "desc",
    ascLabel: "Oldest",
    descLabel: "Newest"
  },
  {
    id: "status",
    label: "Status",
    defaultDir: "asc",
    ascLabel: "Active",
    descLabel: "Paused"
  }
]

const FILTER_OPTIONS: FilterOption<"all" | "enabled" | "disabled">[] = [
  { id: "all", label: "All", count: 3 },
  { id: "enabled", label: "Active", count: 2 },
  { id: "disabled", label: "Disabled", count: 1 }
]

const DEFAULT_VALUE: SortFilterValue<
  "name" | "date" | "status",
  "all" | "enabled" | "disabled"
> = {
  sortBy: "date",
  sortDir: "desc",
  filter: "all"
}

const Harness = () => {
  const [value, setValue] = useState(DEFAULT_VALUE)
  return (
    <div>
      <SortFilterButton
        defaultValue={DEFAULT_VALUE}
        filterOptions={FILTER_OPTIONS}
        onChange={setValue}
        sortOptions={SORT_OPTIONS}
        value={value}
      />
      <output data-testid="state">{JSON.stringify(value)}</output>
      <button type="button">Outside</button>
    </div>
  )
}

describe("SortFilterButton", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("opens on hover after delay and closes on leave, Escape, or outside click", () => {
    render(<Harness />)

    const trigger = screen.getByRole("button", { name: "Sort & Filter" })
    const wrapper = trigger.parentElement as HTMLElement

    fireEvent.mouseEnter(wrapper)
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(150)
    })
    expect(screen.getByRole("menu")).toBeInTheDocument()

    fireEvent.mouseLeave(wrapper)
    act(() => {
      vi.advanceTimersByTime(200)
    })
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()

    // Click toggles immediately
    fireEvent.click(trigger)
    expect(screen.getByRole("menu")).toBeInTheDocument()

    fireEvent.keyDown(document, { key: "Escape" })
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()

    fireEvent.click(trigger)
    fireEvent.mouseDown(screen.getByRole("button", { name: "Outside" }))
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
  })

  it("selects sort field with defaultDir, toggles direction, filters status, and resets", () => {
    render(<Harness />)

    fireEvent.click(screen.getByRole("button", { name: "Sort & Filter" }))

    // Select Name -> defaults to asc (A–Z), popover stays open
    fireEvent.click(screen.getByRole("menuitemradio", { name: /Name/i }))
    expect(screen.getByTestId("state").textContent).toBe(
      JSON.stringify({ sortBy: "name", sortDir: "asc", filter: "all" })
    )
    expect(screen.getByRole("menu")).toBeInTheDocument()
    expect(screen.getByText("A–Z")).toBeInTheDocument()

    // Click Name again -> toggles to desc (Z–A)
    fireEvent.click(screen.getByRole("menuitemradio", { name: /Name/i }))
    expect(screen.getByTestId("state").textContent).toBe(
      JSON.stringify({ sortBy: "name", sortDir: "desc", filter: "all" })
    )
    expect(screen.getByText("Z–A")).toBeInTheDocument()

    // Filter by Disabled
    fireEvent.click(screen.getByRole("menuitemradio", { name: /Disabled/i }))
    expect(screen.getByTestId("state").textContent).toBe(
      JSON.stringify({ sortBy: "name", sortDir: "desc", filter: "disabled" })
    )

    // Reset restores default value
    fireEvent.click(screen.getByRole("button", { name: "Reset" }))
    expect(screen.getByTestId("state").textContent).toBe(
      JSON.stringify(DEFAULT_VALUE)
    )
  })
})
