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
import BlockedPage, { parseBlockedPageParams } from "./BlockedPage"

describe("BlockedPage", () => {
  beforeEach(() => {
    openPopupWithNavigation.mockClear()
    window.history.replaceState({}, "", "/blocked.html?url=https%3A%2F%2Fexample.com%2Fshorts")
  })

  it("displays the blocked hostname, full URL, and Try Again button for HTTP targets", () => {
    render(<BlockedPage />)

    expect(screen.getByText("Website Blocked")).toBeInTheDocument()
    expect(screen.getByText("Blocked Target")).toBeInTheDocument()
    expect(screen.getByText("example.com")).toBeInTheDocument()
    expect(screen.getByText("https://example.com/shorts")).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: /try again/i })
    ).toBeInTheDocument()
  })

  it("labels wildcard patterns clearly and hides Try Again button", () => {
    window.history.replaceState(
      {},
      "",
      "/blocked.html?url=" + encodeURIComponent("*://127.0.0.1:*/blocked-target*")
    )
    render(<BlockedPage />)

    expect(screen.getByText("Blocked Pattern")).toBeInTheDocument()
    expect(screen.getByText("*://127.0.0.1:*/blocked-target*")).toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: /try again/i })
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: /manage rules/i })
    ).toBeInTheDocument()
  })

  it("preserves full unencoded URL with query params and hash from regexSubstitution", () => {
    const parsed = parseBlockedPageParams(
      "?rule=abc.com&url=https://abc.com/browse?page=10&sort=asc",
      "#top"
    )
    expect(parsed).toEqual({
      rawUrl: "https://abc.com/browse?page=10&sort=asc#top",
      rawRule: "abc.com"
    })

    window.history.replaceState(
      {},
      "",
      "/blocked.html?rule=*%3A%2F%2Fabc.com%2F*&url=https://abc.com/browse?page=10&sort=asc#top"
    )
    render(<BlockedPage />)

    expect(screen.getByText("Blocked Target")).toBeInTheDocument()
    expect(screen.getByText("abc.com")).toBeInTheDocument()
    expect(
      screen.getByText("https://abc.com/browse?page=10&sort=asc#top")
    ).toBeInTheDocument()
    expect(
      screen.getByText("Matched rule: *://abc.com/*")
    ).toBeInTheDocument()
    expect(
      screen.getByRole("button", { name: /try again/i })
    ).toBeInTheDocument()
  })

  it("hides Try Again button for non-http schemes", () => {
    window.history.replaceState(
      {},
      "",
      "/blocked.html?url=" + encodeURIComponent("javascript:alert(1)")
    )
    render(<BlockedPage />)

    expect(
      screen.queryByRole("button", { name: /try again/i })
    ).not.toBeInTheDocument()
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
