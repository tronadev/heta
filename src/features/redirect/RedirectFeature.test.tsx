// @vitest-environment happy-dom
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("../../core/browser/dnr", () => ({
  applyRedirectRules: vi.fn().mockResolvedValue(undefined)
}))

import type { RedirectRule } from "../../core"
import { ConfirmProvider, ToastProvider } from "../../ui"
import { RedirectFeature } from "./RedirectFeature"

const INITIAL_RULES: RedirectRule[] = [
  {
    id: "1",
    fromUrl: "gamma.com",
    toUrl: "https://www.apple.com",
    modifiedAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "2",
    fromUrl: "alpha.com",
    toUrl: "https://zebra.com",
    modifiedAt: "2026-01-01T00:00:00.000Z"
  },
  {
    id: "3",
    fromUrl: "beta.com",
    toUrl: "https://docs.middle.com",
    modifiedAt: "2026-01-01T00:00:00.000Z"
  }
]

const TestHarness = () => {
  const [rules, setRules] = useState<RedirectRule[]>(INITIAL_RULES)
  return (
    <ConfirmProvider>
      <ToastProvider>
        <RedirectFeature onChange={setRules} value={rules} />
      </ToastProvider>
    </ConfirmProvider>
  )
}

describe("RedirectFeature multi-select and sort/filter", () => {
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

    await user.click(screen.getByLabelText("Select gamma.com"))
    expect(
      screen.getByRole("status", { name: "1 selected, 3 total" })
    ).toBeInTheDocument()

    const bulkActionsBtn = screen.getByRole("button", {
      name: "Bulk actions (1)"
    })
    const selectBtn = screen.getByTitle("Select all")
    expect(
      Boolean(
        bulkActionsBtn.compareDocumentPosition(selectBtn) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true)

    // Hover BulkSelectButton and invert selection -> alpha.com and beta.com
    await user.hover(selectBtn)
    await user.click(
      await screen.findByRole("menuitem", { name: "Invert selection" })
    )
    expect(
      screen.getByRole("status", { name: "2 selected, 3 total" })
    ).toBeInTheDocument()

    // Disable selected
    await user.click(screen.getByRole("button", { name: "Bulk actions (2)" }))
    expect(
      screen.getByRole("menuitem", { name: "Enable selected" })
    ).toBeDisabled()
    await user.click(
      screen.getByRole("menuitem", { name: "Disable selected" })
    )
    expect(
      screen.getByText("Disable 2 selected redirect rule(s)?")
    ).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Disable Selected" }))

    await waitFor(() => {
      expect(screen.getByText("alpha.com")).toHaveClass("line-through")
      expect(screen.getByText("beta.com")).toHaveClass("line-through")
    })

    // Re-enable selected
    await user.click(screen.getByRole("button", { name: "Bulk actions (2)" }))
    expect(
      screen.getByRole("menuitem", { name: "Disable selected" })
    ).toBeDisabled()
    await user.click(screen.getByRole("menuitem", { name: "Enable selected" }))
    expect(
      screen.getByText("Enable 2 selected redirect rule(s)?")
    ).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Enable Selected" }))

    await waitFor(() => {
      expect(screen.getByText("alpha.com")).not.toHaveClass("line-through")
      expect(screen.getByText("beta.com")).not.toHaveClass("line-through")
    })

    // Delete selected
    await user.click(screen.getByRole("button", { name: "Bulk actions (2)" }))
    await user.click(screen.getByRole("menuitem", { name: "Delete selected" }))
    expect(
      screen.getByText("Remove 2 selected redirect rule(s)?")
    ).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Delete Selected" }))

    await waitFor(() => {
      expect(screen.queryByText("alpha.com")).not.toBeInTheDocument()
      expect(screen.queryByText("beta.com")).not.toBeInTheDocument()
    })
    expect(screen.getByText("gamma.com")).toBeInTheDocument()
    expect(
      screen.getByRole("status", { name: "1 active, 1 total" })
    ).toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: /Bulk actions/i })
    ).not.toBeInTheDocument()
  })

  it("places Add before Sort & Filter and supports separate Source URL and Target URL sorting plus status filtering", async () => {
    const user = userEvent.setup()
    render(<TestHarness />)

    const toInput = screen.getByPlaceholderText(/To URL/i)
    const addBtn = screen.getByRole("button", { name: "Add" })
    const sortFilterBtn = screen.getByRole("button", { name: "Sort & Filter" })

    expect(
      screen.queryByTitle("Add multiple redirect rules (Bulk Add)")
    ).not.toBeInTheDocument()
    expect(
      Boolean(
        toInput.compareDocumentPosition(addBtn) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true)
    expect(
      Boolean(
        addBtn.compareDocumentPosition(sortFilterBtn) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true)

    await user.click(sortFilterBtn)

    // Sort by Source URL asc: alpha.com < beta.com < gamma.com
    await user.click(screen.getByRole("menuitemradio", { name: /Source URL/i }))
    expect(
      Boolean(
        screen.getByText("alpha.com").compareDocumentPosition(
          screen.getByText("gamma.com")
        ) & Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true)

    // Sort by Target URL asc (strips scheme and www.): apple.com < docs.middle.com < zebra.com
    await user.click(screen.getByRole("menuitemradio", { name: /Target URL/i }))
    expect(
      Boolean(
        screen.getByText("https://www.apple.com").compareDocumentPosition(
          screen.getByText("https://docs.middle.com")
        ) & Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true)
    expect(
      Boolean(
        screen.getByText("https://docs.middle.com").compareDocumentPosition(
          screen.getByText("https://zebra.com")
        ) & Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true)

    // Filter to Disabled -> empty state + Reset Filter
    await user.click(screen.getByRole("menuitemradio", { name: /Disabled/i }))
    await waitFor(() => {
      expect(screen.getByText("No matching redirect rules")).toBeInTheDocument()
    })

    await user.click(screen.getByRole("button", { name: "Reset Filter" }))
    await waitFor(() => {
      expect(screen.getByText("alpha.com")).toBeInTheDocument()
      expect(screen.getByText("beta.com")).toBeInTheDocument()
      expect(screen.getByText("gamma.com")).toBeInTheDocument()
    })
  })

  it("adds a redirect rule with preservePath enabled and displays keep path badge", async () => {
    const user = userEvent.setup()
    render(<TestHarness />)

    const fromInput = screen.getByPlaceholderText(/From pattern/i)
    const toInput = screen.getByPlaceholderText(/To URL/i)
    const preserveBtn = screen.getByRole("button", {
      name: "Preserve path and query"
    })

    expect(preserveBtn).toHaveAttribute("aria-pressed", "false")
    await user.click(preserveBtn)
    expect(preserveBtn).toHaveAttribute("aria-pressed", "true")

    await user.type(fromInput, "old.reddit.com")
    await user.type(toInput, "reddit.com")
    await user.click(screen.getByRole("button", { name: "Add" }))

    await waitFor(() => {
      expect(screen.getByText("old.reddit.com")).toBeInTheDocument()
      expect(screen.getByText("keep path")).toBeInTheDocument()
    })
  })

  it("applies preservePath checkbox in Bulk Add dialog footer to newly added rules", async () => {
    const user = userEvent.setup()
    render(<TestHarness />)

    await user.hover(screen.getByRole("button", { name: "Add" }))
    await user.click(
      await screen.findByRole("menuitem", { name: "Add Multiple" })
    )

    const checkbox = await screen.findByLabelText(/Keep path & query/i)
    expect(checkbox).not.toBeChecked()
    await user.click(checkbox)
    expect(checkbox).toBeChecked()

    await user.type(
      screen.getByPlaceholderText(/old\.example\.com/i),
      "old.x.com x.com\nold.y.com y.com"
    )
    await user.click(screen.getByRole("button", { name: "Add Rules" }))

    await waitFor(() => {
      expect(screen.getByText("old.x.com")).toBeInTheDocument()
      expect(screen.getByText("old.y.com")).toBeInTheDocument()
      expect(screen.getAllByText("keep path")).toHaveLength(2)
    })
  })

  it("toggles preservePath directly from the rule row quick action button", async () => {
    const user = userEvent.setup()
    render(<TestHarness />)

    expect(screen.queryByText("keep path")).not.toBeInTheDocument()

    const toggleOnBtn = screen.getByRole("button", {
      name: "Enable preserve path for alpha.com"
    })
    await user.click(toggleOnBtn)

    await waitFor(() => {
      expect(screen.getByText("keep path")).toBeInTheDocument()
    })

    const toggleOffBtn = screen.getByRole("button", {
      name: "Disable preserve path for alpha.com"
    })
    expect(toggleOffBtn).toHaveAttribute("aria-pressed", "true")
    await user.click(toggleOffBtn)

    await waitFor(() => {
      expect(screen.queryByText("keep path")).not.toBeInTheDocument()
    })
  })

  it("consolidates bulk add results into a single summary toast", async () => {
    const user = userEvent.setup()
    render(<TestHarness />)

    await user.hover(screen.getByRole("button", { name: "Add" }))
    await user.click(
      await screen.findByRole("menuitem", { name: "Add Multiple" })
    )

    await user.type(
      screen.getByPlaceholderText(/old\.example\.com/i),
      "new-src.com new-dst.com\nalpha.com other.com\nbadlineonly"
    )
    await user.click(screen.getByRole("button", { name: "Add Rules" }))

    await waitFor(() => {
      expect(
        screen.getByText("Added 1 rule · 1 duplicate · 1 invalid.")
      ).toBeInTheDocument()
    })
  })
})
