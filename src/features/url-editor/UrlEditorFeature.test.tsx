// @vitest-environment happy-dom
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { ConfirmProvider, ToastProvider } from "../../ui"
import { UrlEditorFeature } from "./UrlEditorFeature"

const serviceMocks = vi.hoisted(() => ({
  loadActiveTabUrl: vi.fn<() => Promise<string>>(),
  applyUrlToActiveTab: vi.fn<
    (url: string) => Promise<{ success: boolean; message: string }>
  >(),
  copyUrlToClipboard: vi.fn<(url: string) => Promise<boolean>>(),
  loadPinnedState: vi.fn<() => Promise<boolean>>(),
  savePinnedState: vi.fn<(pinned: boolean) => Promise<boolean>>()
}))

vi.mock("./urlEditorService", () => serviceMocks)

const renderUrlEditor = () =>
  render(
    <ConfirmProvider>
      <ToastProvider>
        <UrlEditorFeature />
      </ToastProvider>
    </ConfirmProvider>
  )

describe("UrlEditorFeature", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    serviceMocks.loadActiveTabUrl.mockResolvedValue(
      "https://www.google.com/search?q=heta"
    )
    serviceMocks.applyUrlToActiveTab.mockResolvedValue({
      success: true,
      message: "Applied to active tab."
    })
    serviceMocks.copyUrlToClipboard.mockResolvedValue(true)
    serviceMocks.loadPinnedState.mockResolvedValue(true)
    serviceMocks.savePinnedState.mockResolvedValue(true)
  })

  it("loads active tab URL and hides Clean button when URL is already clean", async () => {
    renderUrlEditor()

    expect(
      await screen.findByDisplayValue("https://www.google.com/search?q=heta")
    ).toBeInTheDocument()
    expect(screen.getByLabelText("Host")).toHaveValue("www.google.com")
    expect(screen.getByLabelText("Path")).toHaveValue("/search")
    expect(screen.queryByRole("button", { name: /Clean/i })).toBeNull()
  })

  it("shows Clean button when URL matches tracking rules and cleans in place", async () => {
    const user = userEvent.setup()
    serviceMocks.loadActiveTabUrl.mockResolvedValue(
      "https://www.google.com/search?q=heta&ved=abc&ei=123&utm_source=test"
    )

    renderUrlEditor()

    const cleanButton = await screen.findByRole("button", {
      name: /Clean \(3\)/i
    })
    expect(cleanButton).toBeInTheDocument()

    await user.click(cleanButton)

    await waitFor(() => {
      expect(screen.queryByRole("button", { name: /Clean/i })).toBeNull()
    })
    expect(
      screen.getByText("https://www.google.com/search?q=heta")
    ).toBeInTheDocument()
    expect(screen.getByText(/Cleaned URL:/i)).toBeInTheDocument()
  })

  it("resets edited fields on Reload even when active tab URL has not changed", async () => {
    const user = userEvent.setup()
    renderUrlEditor()

    const hostInput = await screen.findByLabelText("Host")
    await user.clear(hostInput)
    await user.type(hostInput, "modified.example")
    expect(hostInput).toHaveValue("modified.example")

    await user.click(
      screen.getByRole("button", { name: "Reload URL from active tab" })
    )

    await waitFor(() => {
      expect(screen.getByLabelText("Host")).toHaveValue("www.google.com")
    })
    expect(
      screen.getByRole("button", { name: "URL reloaded" })
    ).toBeInTheDocument()
    expect(
      screen.queryByText("Reloaded active tab URL.")
    ).not.toBeInTheDocument()
  })

  it("shows inline Copied! feedback instead of toast when copying preview URL", async () => {
    const user = userEvent.setup()
    renderUrlEditor()

    await screen.findByLabelText("Host")
    await user.click(screen.getByRole("button", { name: "Copy Preview" }))

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Copied!" })
      ).toBeInTheDocument()
    })
    expect(screen.queryByText("Preview URL copied.")).not.toBeInTheDocument()
  })

  it("shows specific field error for invalid port and disables Apply button", async () => {
    const user = userEvent.setup()
    renderUrlEditor()

    const portInput = await screen.findByLabelText("Port")
    await user.type(portInput, "99999")

    expect(
      screen.getAllByText("Port must be a number between 1 and 65535.").length
    ).toBeGreaterThan(0)
    expect(
      screen.getByRole("button", { name: "Apply to Tab" })
    ).toBeDisabled()
  })

  it("does not trigger Ctrl+Enter apply shortcut while info dialog is open", async () => {
    const user = userEvent.setup()
    renderUrlEditor()

    await screen.findByLabelText("Host")
    await user.click(
      screen.getByRole("button", { name: "About URL Editor feature" })
    )
    expect(screen.getByText("URL Editor Feature")).toBeInTheDocument()

    await user.keyboard("{Control>}{Enter}{/Control}")
    expect(serviceMocks.applyUrlToActiveTab).not.toHaveBeenCalled()
  })

  it("preserves blank draft query parameter rows after applying URL", async () => {
    const user = userEvent.setup()
    renderUrlEditor()

    await screen.findByLabelText("Host")
    await user.click(screen.getByRole("button", { name: "Add parameter" }))

    expect(screen.getByLabelText("Parameter 2 key")).toHaveValue("")

    await user.click(screen.getByRole("button", { name: "Apply to Tab" }))

    await waitFor(() => {
      expect(serviceMocks.applyUrlToActiveTab).toHaveBeenCalledWith(
        "https://www.google.com/search?q=heta"
      )
    })
    expect(screen.getByLabelText("Parameter 2 key")).toBeInTheDocument()
  })
})
