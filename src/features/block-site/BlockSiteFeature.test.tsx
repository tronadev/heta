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

  it("hides Clear Selected initially, supports selection/invert, and removes selected items on confirm", async () => {
    const user = userEvent.setup()
    render(<TestHarness />)

    expect(
      screen.queryByRole("button", { name: "Clear selected" })
    ).not.toBeInTheDocument()
    expect(screen.getByText("3 active")).toBeInTheDocument()

    // Select alpha.com
    await user.click(screen.getByLabelText("Select alpha.com"))
    expect(screen.getByText("1 selected")).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: "Clear selected" })
    ).toBeInTheDocument()

    // Hover BulkSelectButton and click Invert selection -> beta.com and gamma.com selected
    await user.hover(screen.getByTitle("Select all"))
    const invertItem = await screen.findByRole("menuitem", {
      name: "Invert selection"
    })
    await user.click(invertItem)

    expect(screen.getByText("2 selected")).toBeInTheDocument()

    // Confirm bulk removal
    await user.click(screen.getByRole("button", { name: "Clear selected" }))
    expect(screen.getByText("Remove 2 selected domain(s)?")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Clear Selected" }))

    await waitFor(() => {
      expect(screen.queryByText("beta.com")).not.toBeInTheDocument()
      expect(screen.queryByText("gamma.com")).not.toBeInTheDocument()
    })

    expect(screen.getByText("alpha.com")).toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: "Clear selected" })
    ).not.toBeInTheDocument()
  })
})
