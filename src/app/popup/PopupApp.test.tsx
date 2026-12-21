// @vitest-environment happy-dom
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { describe, expect, it, vi } from "vitest"
import { fakeBrowser } from "wxt/testing/fake-browser"

import { APP_TABS, STORAGE_KEYS } from "../../core"
import { PopupApp } from "./PopupApp"

describe("PopupApp", () => {
  it("renders workspace tabs by default and switches modes and tabs via shortcuts and buttons", async () => {
    const user = userEvent.setup()
    render(<PopupApp />)

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Batch" })).toBeInTheDocument()
    })

    // Switch to Active Tab mode using keyboard shortcut "2"
    fireEvent.keyDown(window, { key: "2" })
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Freeze" })).toBeInTheDocument()
    })

    // Switch to next tab inside Active Tab mode using "w"
    fireEvent.keyDown(window, { key: "w" })
    await waitFor(async () => {
      const saved = await fakeBrowser.storage.local.get(STORAGE_KEYS.ACTIVE_TAB)
      expect(saved[STORAGE_KEYS.ACTIVE_TAB]).toBe(APP_TABS.URL_EDITOR)
    })

    // Open Settings modal and verify shortcut "1" is ignored while modal is open
    await user.click(screen.getByTitle("Extension Settings"))
    fireEvent.keyDown(window, { key: "1" })
    expect(screen.getByRole("button", { name: "Freeze" })).toBeInTheDocument()
  })

  it("jumps straight to Freeze Tab when a pendingProtectedUrl is stored", async () => {
    await fakeBrowser.storage.local.set({
      [STORAGE_KEYS.PENDING_PROTECTED_URL]: "https://protect-me.example.com"
    })

    render(<PopupApp />)

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Freeze" })).toBeInTheDocument()
    })
  })

  it("ignores harmless chrome.runtime errors when querying tabs", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {})
    render(<PopupApp />)
    await waitFor(() => {
      expect(screen.getByText("Heta - Tab Helper")).toBeInTheDocument()
    })
  })
})
