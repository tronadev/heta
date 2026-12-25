// @vitest-environment happy-dom
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  getAllExtensionCommands,
  openExtensionShortcutSettings
} from "../../../core"
import { ShortcutsModal } from "./ShortcutsModal"

vi.mock("../../../core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../../core")>()
  return {
    ...actual,
    getAllExtensionCommands: vi.fn(),
    openExtensionShortcutSettings: vi.fn()
  }
})

describe("ShortcutsModal", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("renders popup shortcuts by default and switches to live extension shortcuts", async () => {
    vi.mocked(getAllExtensionCommands).mockResolvedValue([
      {
        name: "_execute_action",
        title: "Open Heta Popup",
        description: "Open the popup from anywhere",
        shortcut: "Ctrl+Shift+H"
      },
      {
        name: "toggle-freeze-active-tab",
        title: "Toggle Freeze (Active Tab)",
        description: "Lock or unlock Freeze protection",
        shortcut: ""
      }
    ])

    render(<ShortcutsModal onClose={vi.fn()} open />)

    expect(screen.getByText("Switch to Workspace")).toBeInTheDocument()

    fireEvent.click(screen.getByRole("button", { name: "Extension" }))

    await waitFor(() => {
      expect(screen.getByText("Open Heta Popup")).toBeInTheDocument()
    })

    expect(screen.getByText("Ctrl+Shift+H")).toBeInTheDocument()
    expect(screen.getByText("Toggle Freeze (Active Tab)")).toBeInTheDocument()
    expect(screen.getByText("Not set")).toBeInTheDocument()
  })

  it("opens browser shortcut settings when clicking Customize", async () => {
    vi.mocked(getAllExtensionCommands).mockResolvedValue([
      {
        name: "_execute_action",
        title: "Open Heta Popup",
        description: "Open the popup from anywhere",
        shortcut: "Alt+Shift+H"
      }
    ])
    vi.mocked(openExtensionShortcutSettings).mockResolvedValue({
      opened: true,
      method: "native"
    })

    render(<ShortcutsModal onClose={vi.fn()} open />)

    fireEvent.click(screen.getByRole("button", { name: "Extension" }))
    await waitFor(() => {
      expect(screen.getByText("Open Heta Popup")).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole("button", { name: /Customize/i }))

    await waitFor(() => {
      expect(openExtensionShortcutSettings).toHaveBeenCalledTimes(1)
    })
  })

  it("shows manual about:addons hint and copies URL when Firefox shortcut settings cannot open", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText }
    })

    vi.mocked(getAllExtensionCommands).mockResolvedValue([
      {
        name: "_execute_action",
        title: "Open Heta Popup",
        description: "Open the popup from anywhere",
        shortcut: "Alt+Shift+H"
      }
    ])
    vi.mocked(openExtensionShortcutSettings).mockResolvedValue({
      opened: false,
      method: "unsupported",
      url: "about:addons"
    })

    render(<ShortcutsModal onClose={vi.fn()} open />)

    fireEvent.click(screen.getByRole("button", { name: "Extension" }))
    await waitFor(() => {
      expect(screen.getByText("Open Heta Popup")).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole("button", { name: /Customize/i }))

    await waitFor(() => {
      expect(
        screen.getByText("Open about:addons -> Manage Extension Shortcuts.")
      ).toBeInTheDocument()
    })
    expect(writeText).toHaveBeenCalledWith("about:addons")
    expect(screen.getByText("Copied URL")).toBeInTheDocument()
  })
})
