// @vitest-environment happy-dom
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

const openPopupWithNavigation = vi.hoisted(() => vi.fn(async () => {}))

vi.mock("../../core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../core")>()
  return {
    ...actual,
    openPopupWithNavigation
  }
})

import { APP_TABS } from "../../core"
import BlockedPage from "./BlockedPage"

describe("BlockedPage", () => {
  beforeEach(() => {
    openPopupWithNavigation.mockClear()
    window.history.replaceState({}, "", "/blocked.html?url=https%3A%2F%2Fexample.com%2Fshorts")
  })

  it("displays the blocked hostname and full URL from query parameters", () => {
    render(<BlockedPage />)

    expect(screen.getByText("Website Blocked")).toBeInTheDocument()
    expect(screen.getByText("example.com")).toBeInTheDocument()
    expect(screen.getByText("https://example.com/shorts")).toBeInTheDocument()
  })

  it("navigates to Block Site dashboard when Manage Rules is clicked", async () => {
    const user = userEvent.setup()
    render(<BlockedPage />)

    await user.click(screen.getByRole("button", { name: /manage rules/i }))
    expect(openPopupWithNavigation).toHaveBeenCalledWith({
      tabId: APP_TABS.BLOCK_SITE,
      mode: "workspace"
    })
  })
})
