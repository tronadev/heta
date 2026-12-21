// @vitest-environment happy-dom
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("../../core/browser/dnr", () => ({
  applyBlockRules: vi.fn().mockResolvedValue(undefined)
}))

vi.mock("../../core/storage/stateStore", () => ({
  getCurrentState: vi.fn().mockResolvedValue({ blockedDomains: [] }),
  saveCurrentState: vi.fn().mockResolvedValue(undefined)
}))

import type { BlockedDomain } from "../../core"
import { ConfirmProvider, ToastProvider } from "../../ui"
import { BlockSiteFeature } from "./BlockSiteFeature"

const INITIAL_DOMAINS: BlockedDomain[] = [
  { id: "1", domain: "alpha.com", modifiedAt: "2026-01-01T00:00:00.000Z" },
  { id: "2", domain: "beta.com", modifiedAt: "2026-01-01T00:00:00.000Z" },
  { id: "3", domain: "gamma.com", modifiedAt: "2026-01-01T00:00:00.000Z" }
]

const TestHarness = () => {
  const [domains, setDomains] = useState<BlockedDomain[]>(INITIAL_DOMAINS)
  return (
    <ConfirmProvider>
      <ToastProvider>
        <BlockSiteFeature onChange={setDomains} value={domains} />
      </ToastProvider>
    </ConfirmProvider>
  )
}

describe("BlockSiteFeature multi-select", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("hides Bulk actions initially, places it before BulkSelectButton, and confirms disable, enable, and delete flows", async () => {
    const user = userEvent.setup()
    render(<TestHarness />)

    expect(
      screen.queryByRole("button", { name: /Bulk actions/i })
    ).not.toBeInTheDocument()
    expect(screen.getByText("3 active")).toBeInTheDocument()

    // Select alpha.com
    await user.click(screen.getByLabelText("Select alpha.com"))
    expect(screen.getByText("1 selected")).toBeInTheDocument()

    const bulkActionsBtn = screen.getByRole("button", {
      name: "Bulk actions (1)"
    })
    const selectBtn = screen.getByTitle("Select all")
    // Verify BulkActionsButton renders to the left of BulkSelectButton
    expect(
      Boolean(
        bulkActionsBtn.compareDocumentPosition(selectBtn) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true)

    // Hover BulkSelectButton and click Invert selection -> beta.com and gamma.com selected
    await user.hover(selectBtn)
    const invertItem = await screen.findByRole("menuitem", {
      name: "Invert selection"
    })
    await user.click(invertItem)
    expect(screen.getByText("2 selected")).toBeInTheDocument()

    // Click Bulk actions -> Enable selected is disabled when all selected are active
    await user.click(screen.getByRole("button", { name: "Bulk actions (2)" }))
    expect(
      screen.getByRole("menuitem", { name: "Enable selected" })
    ).toBeDisabled()

    // Disable selected with confirmation
    await user.click(
      screen.getByRole("menuitem", { name: "Disable selected" })
    )
    expect(screen.getByText("Disable 2 selected domain(s)?")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Disable Selected" }))

    await waitFor(() => {
      expect(screen.getByText("beta.com")).toHaveClass("line-through")
      expect(screen.getByText("gamma.com")).toHaveClass("line-through")
    })

    // Open Bulk actions -> Disable selected is now disabled, Enable selected is enabled
    await user.click(screen.getByRole("button", { name: "Bulk actions (2)" }))
    expect(
      screen.getByRole("menuitem", { name: "Disable selected" })
    ).toBeDisabled()
    await user.click(screen.getByRole("menuitem", { name: "Enable selected" }))
    expect(screen.getByText("Enable 2 selected domain(s)?")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Enable Selected" }))

    await waitFor(() => {
      expect(screen.getByText("beta.com")).not.toHaveClass("line-through")
      expect(screen.getByText("gamma.com")).not.toHaveClass("line-through")
    })

    // Confirm bulk removal
    await user.click(screen.getByRole("button", { name: "Bulk actions (2)" }))
    await user.click(screen.getByRole("menuitem", { name: "Delete selected" }))
    expect(screen.getByText("Remove 2 selected domain(s)?")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Delete Selected" }))

    await waitFor(() => {
      expect(screen.queryByText("beta.com")).not.toBeInTheDocument()
      expect(screen.queryByText("gamma.com")).not.toBeInTheDocument()
    })

    expect(screen.getByText("alpha.com")).toBeInTheDocument()
    expect(screen.getByText("1 active")).toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: /Bulk actions/i })
    ).not.toBeInTheDocument()
  })

  it("places Sort & Filter between input and Add button and supports sorting and status filtering", async () => {
    const user = userEvent.setup()
    render(<TestHarness />)

    const input = screen.getByPlaceholderText(/Domain or URL to block/i)
    const sortFilterBtn = screen.getByRole("button", { name: "Sort & Filter" })
    const addBtn = screen.getByRole("button", { name: "Add" })

    expect(
      Boolean(
        input.compareDocumentPosition(sortFilterBtn) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true)
    expect(
      Boolean(
        sortFilterBtn.compareDocumentPosition(addBtn) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true)

    // Open Sort & Filter, sort by Name descending (Z–A)
    await user.click(sortFilterBtn)
    await user.click(screen.getByRole("menuitemradio", { name: /Name/i }))
    await user.click(screen.getByRole("menuitemradio", { name: /Name/i }))

    const gamma = screen.getByText("gamma.com")
    const alpha = screen.getByText("alpha.com")
    expect(
      Boolean(
        gamma.compareDocumentPosition(alpha) & Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true)

    // Filter to Disabled (none currently disabled) -> shows empty state + Reset Filter
    await user.click(screen.getByRole("menuitemradio", { name: /Disabled/i }))
    await waitFor(() => {
      expect(screen.getByText("No matching domains")).toBeInTheDocument()
    })

    await user.click(screen.getByRole("button", { name: "Reset Filter" }))
    await waitFor(() => {
      expect(screen.getByText("alpha.com")).toBeInTheDocument()
      expect(screen.getByText("beta.com")).toBeInTheDocument()
      expect(screen.getByText("gamma.com")).toBeInTheDocument()
    })
  })
})
