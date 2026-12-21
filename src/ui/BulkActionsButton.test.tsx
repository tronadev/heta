// @vitest-environment happy-dom
import { act, fireEvent, render, screen } from "@testing-library/react"
import { Power, PowerOff, Trash2 } from "lucide-react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { BulkActionsButton, type BulkActionItem } from "./BulkActionsButton"

const createActions = (
  overrides?: Array<Partial<BulkActionItem> | undefined>
): BulkActionItem[] => [
  {
    id: "disable",
    label: "Disable selected",
    icon: <PowerOff className="h-3.5 w-3.5" />,
    tone: "amber",
    onClick: vi.fn(),
    ...overrides?.[0]
  },
  {
    id: "enable",
    label: "Enable selected",
    icon: <Power className="h-3.5 w-3.5" />,
    tone: "teal",
    onClick: vi.fn(),
    ...overrides?.[1]
  },
  {
    id: "delete",
    label: "Delete selected",
    icon: <Trash2 className="h-3.5 w-3.5" />,
    tone: "rose",
    onClick: vi.fn(),
    ...overrides?.[2]
  }
]

describe("BulkActionsButton", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("toggles menu immediately on click and closes on outside click or Escape", () => {
    const actions = createActions()
    render(
      <div>
        <BulkActionsButton actions={actions} label="Bulk actions (2)" />
        <button type="button">Outside</button>
      </div>
    )

    const trigger = screen.getByRole("button", { name: "Bulk actions (2)" })
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()

    // Click opens immediately without hover delay
    fireEvent.click(trigger)
    expect(screen.getByRole("menu")).toBeInTheDocument()
    expect(
      screen.getByRole("menuitem", { name: "Disable selected" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("menuitem", { name: "Enable selected" })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("menuitem", { name: "Delete selected" })
    ).toBeInTheDocument()

    // Escape closes menu
    fireEvent.keyDown(document, { key: "Escape" })
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()

    // Outside click closes menu
    fireEvent.click(trigger)
    expect(screen.getByRole("menu")).toBeInTheDocument()
    fireEvent.mouseDown(screen.getByRole("button", { name: "Outside" }))
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()

    // Clicking trigger again toggles closed
    fireEvent.click(trigger)
    expect(screen.getByRole("menu")).toBeInTheDocument()
    fireEvent.click(trigger)
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
  })

  it("opens on hover after delay, executes action, and closes on leave", () => {
    const onDelete = vi.fn()
    const actions = createActions([undefined, undefined, { onClick: onDelete }])
    render(<BulkActionsButton actions={actions} />)

    const trigger = screen.getByRole("button", { name: "Bulk actions" })
    const wrapper = trigger.parentElement as HTMLElement

    fireEvent.mouseEnter(wrapper)
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(150)
    })
    expect(screen.getByRole("menu")).toBeInTheDocument()

    // Leave closes after delay
    fireEvent.mouseLeave(wrapper)
    act(() => {
      vi.advanceTimersByTime(200)
    })
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()

    // Re-open and click Delete selected
    fireEvent.mouseEnter(wrapper)
    act(() => {
      vi.advanceTimersByTime(150)
    })
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete selected" }))
    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
  })

  it("respects disabled items and never opens when button is disabled or actions are empty", () => {
    const onEnable = vi.fn()
    const actions = createActions([
      undefined,
      { disabled: true, onClick: onEnable }
    ])
    const { rerender } = render(<BulkActionsButton actions={actions} />)

    const trigger = screen.getByRole("button", { name: "Bulk actions" })
    fireEvent.click(trigger)

    const enableItem = screen.getByRole("menuitem", { name: "Enable selected" })
    expect(enableItem).toBeDisabled()
    fireEvent.click(enableItem)
    expect(onEnable).not.toHaveBeenCalled()

    rerender(<BulkActionsButton actions={[]} />)
    const emptyTrigger = screen.getByRole("button", { name: "Bulk actions" })
    expect(emptyTrigger).toBeDisabled()
    fireEvent.mouseEnter(emptyTrigger.parentElement as HTMLElement)
    act(() => {
      vi.advanceTimersByTime(200)
    })
    expect(screen.queryByRole("menu")).not.toBeInTheDocument()
  })
})
