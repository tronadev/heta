// @vitest-environment happy-dom
import { fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"

import { PatternImportDialog } from "./PatternImportDialog"

describe("PatternImportDialog", () => {
  it("runs the 2-step pattern import flow and submits generated URLs", async () => {
    const user = userEvent.setup()
    const onImport = vi.fn()
    const onClose = vi.fn()

    render(
      <PatternImportDialog
        onClose={onClose}
        onImport={onImport}
        open={true}
      />
    )

    expect(screen.getByText("1/2")).toBeInTheDocument()
    const continueBtn = screen.getByRole("button", { name: /continue/i })
    expect(continueBtn).toBeDisabled()

    fireEvent.change(
      screen.getByPlaceholderText("https://example.com/item/{id}"),
      { target: { value: "https://example.com/page/{id}" } }
    )
    await user.type(screen.getByPlaceholderText("Start ID"), "1")
    await user.type(screen.getByPlaceholderText("End ID"), "3")

    expect(continueBtn).toBeEnabled()
    await user.click(continueBtn)

    expect(screen.getByText("2/2")).toBeInTheDocument()
    expect(screen.getByText("3 links")).toBeInTheDocument()
    expect(screen.getByText("https://example.com/page/1")).toBeInTheDocument()
    expect(screen.getByText("https://example.com/page/3")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /import 3 urls/i }))

    expect(onImport).toHaveBeenCalledWith(
      [
        "https://example.com/page/1",
        "https://example.com/page/2",
        "https://example.com/page/3"
      ],
      {
        pattern: "https://example.com/page/{id}",
        startId: "1",
        endId: "3"
      }
    )
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
