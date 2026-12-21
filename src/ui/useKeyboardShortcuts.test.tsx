// @vitest-environment happy-dom
import { fireEvent, render, screen } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"

import { useKeyboardShortcuts } from "./useKeyboardShortcuts"

function TestHost({
  enabled = true,
  onQ,
  onCtrlEnter
}: {
  enabled?: boolean
  onQ: () => void
  onCtrlEnter: () => void
}) {
  useKeyboardShortcuts(
    [
      { key: "q", ignoreInput: true, handler: onQ },
      { key: "Enter", ctrlOrMeta: true, handler: onCtrlEnter }
    ],
    { enabled }
  )
  return <input aria-label="Text field" />
}

describe("useKeyboardShortcuts", () => {
  it("invokes matching shortcuts and respects ignoreInput and modifier keys", () => {
    const onQ = vi.fn()
    const onCtrlEnter = vi.fn()

    render(<TestHost onCtrlEnter={onCtrlEnter} onQ={onQ} />)

    fireEvent.keyDown(window, { key: "q" })
    expect(onQ).toHaveBeenCalledTimes(1)

    const input = screen.getByLabelText("Text field")
    fireEvent.keyDown(input, { key: "q" })
    expect(onQ).toHaveBeenCalledTimes(1)

    fireEvent.keyDown(input, { key: "Enter" })
    expect(onCtrlEnter).not.toHaveBeenCalled()

    fireEvent.keyDown(input, { key: "Enter", ctrlKey: true })
    expect(onCtrlEnter).toHaveBeenCalledTimes(1)
  })

  it("does not trigger handlers when disabled", () => {
    const onQ = vi.fn()
    const onCtrlEnter = vi.fn()

    render(<TestHost enabled={false} onCtrlEnter={onCtrlEnter} onQ={onQ} />)

    fireEvent.keyDown(window, { key: "q" })
    expect(onQ).not.toHaveBeenCalled()
  })
})
