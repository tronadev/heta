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
    expect(
      screen.getByRole("status", { name: "3 active, 3 total" })
    ).toBeInTheDocument()

    // Select alpha.com
    await user.click(screen.getByLabelText("Select alpha.com"))
    expect(
      screen.getByRole("status", { name: "1 selected, 3 total" })
    ).toBeInTheDocument()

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
    expect(
      screen.getByRole("status", { name: "2 selected, 3 total" })
    ).toBeInTheDocument()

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
    expect(
      screen.getByRole("status", { name: "1 active, 1 total" })
    ).toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: /Bulk actions/i })
    ).not.toBeInTheDocument()
  })

  it("places Add before Sort & Filter, hides standalone Bulk Add button, and supports hover Add Multiple plus sorting/filtering", async () => {
    const user = userEvent.setup()
    render(<TestHarness />)

    const input = screen.getByPlaceholderText(/Domain or URL to block/i)
    const addBtn = screen.getByRole("button", { name: "Add" })
    const sortFilterBtn = screen.getByRole("button", { name: "Sort & Filter" })

    expect(
      screen.queryByTitle("Add multiple domains / URLs (Bulk Add)")
    ).not.toBeInTheDocument()
    expect(
      screen.queryByTitle("Block current active site / URL")
    ).not.toBeInTheDocument()
    expect(
      Boolean(
        input.compareDocumentPosition(addBtn) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true)
    expect(
      Boolean(
        addBtn.compareDocumentPosition(sortFilterBtn) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true)

    // Hover Add button -> shows Add Multiple, Block Domain, and Block URL Path
    await user.hover(addBtn)
    const addMultipleItem = await screen.findByRole("menuitem", {
      name: "Add Multiple"
    })
    expect(addMultipleItem).toBeInTheDocument()
    expect(
      screen.getByRole("menuitem", { name: /Block Domain/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole("menuitem", { name: /Block URL Path/i })
    ).toBeInTheDocument()
    await user.unhover(addBtn)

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

  it("consolidates bulk add results into a single summary toast", async () => {
    const user = userEvent.setup()
    render(<TestHarness />)

    await user.hover(screen.getByRole("button", { name: "Add" }))
    await user.click(
      await screen.findByRole("menuitem", { name: "Add Multiple" })
    )

    const textarea = await screen.findByPlaceholderText(/youtube\.com\/shorts/i)
    await user.type(textarea, "newsite.com\nalpha.com\ninvalid domain")
    await user.click(screen.getByRole("button", { name: /Add Domains/i }))

    await waitFor(() => {
      expect(
        screen.getByText("Blocked 1 domain · 1 duplicate · 1 invalid.")
      ).toBeInTheDocument()
    })
  })
})
