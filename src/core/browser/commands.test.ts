import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { EXTENSION_COMMANDS } from "../constants/shortcuts"
import { toggleTabProtection } from "../freeze-tab"
import {
  getAllExtensionCommands,
  handleExtensionCommand,
  openExtensionShortcutSettings
} from "./commands"
import { getActiveTab } from "./tabsApi"

vi.mock("../freeze-tab", () => ({
  toggleTabProtection: vi.fn()
}))

vi.mock("./tabsApi", () => ({
  getActiveTab: vi.fn()
}))

describe("commands adapter", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("merges live browser commands with friendly metadata and preserves unset shortcuts", async () => {
    vi.stubGlobal("chrome", {
      commands: {
        getAll: vi.fn().mockResolvedValue([
          {
            name: EXTENSION_COMMANDS.OPEN_POPUP,
            description: "",
            shortcut: "Alt+Shift+H"
          },
          {
            name: EXTENSION_COMMANDS.TOGGLE_FREEZE_ACTIVE_TAB,
            description: "Custom desc",
            shortcut: ""
          }
        ])
      }
    })

    const result = await getAllExtensionCommands()

    expect(result).toHaveLength(2)
    expect(result[0]).toMatchObject({
      name: EXTENSION_COMMANDS.OPEN_POPUP,
      title: "Open Heta Popup",
      shortcut: "Alt+Shift+H"
    })
    expect(result[1]).toMatchObject({
      name: EXTENSION_COMMANDS.TOGGLE_FREEZE_ACTIVE_TAB,
      title: "Toggle Freeze (Active Tab)",
      shortcut: ""
    })
  })

  it("opens native shortcut settings when supported (Firefox)", async () => {
    const openShortcutSettings = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal("chrome", {
      commands: {
        openShortcutSettings
      }
    })

    const res = await openExtensionShortcutSettings()

    expect(openShortcutSettings).toHaveBeenCalledTimes(1)
    expect(res).toEqual({ opened: true, method: "native" })
  })

  it("falls back to opening chromium shortcuts tab when native method is unavailable", async () => {
    const createTab = vi.fn().mockResolvedValue({ id: 99 })
    vi.stubGlobal("chrome", {
      commands: {},
      tabs: { create: createTab }
    })

    const res = await openExtensionShortcutSettings()

    expect(createTab).toHaveBeenCalledWith({
      url: "chrome://extensions/shortcuts"
    })
    expect(res.opened).toBe(true)
    expect(res.method).toBe("tab")
  })

  it("falls back to browser.commands when chrome.commands is unavailable", async () => {
    const openShortcutSettings = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal("chrome", undefined)
    vi.stubGlobal("browser", {
      commands: {
        openShortcutSettings
      }
    })

    const res = await openExtensionShortcutSettings()

    expect(openShortcutSettings).toHaveBeenCalledTimes(1)
    expect(res).toEqual({ opened: true, method: "native" })
  })

  it("returns about:addons fallback on Firefox when openShortcutSettings is unavailable", async () => {
    const createTab = vi.fn()
    vi.stubGlobal("navigator", {
      userAgent:
        "Mozilla/5.0 (X11; Linux x86_64; rv:136.0) Gecko/20100101 Firefox/136.0"
    })
    vi.stubGlobal("chrome", {
      commands: {},
      tabs: { create: createTab }
    })

    const res = await openExtensionShortcutSettings()

    expect(createTab).not.toHaveBeenCalled()
    expect(res).toEqual({
      opened: false,
      method: "unsupported",
      url: "about:addons"
    })
  })

  it("toggles Freeze protection for the active http/https tab", async () => {
    vi.mocked(toggleTabProtection).mockResolvedValue({
      success: true,
      data: { active: true, entry: null }
    })

    const handled = await handleExtensionCommand(
      EXTENSION_COMMANDS.TOGGLE_FREEZE_ACTIVE_TAB,
      {
        id: 42,
        url: "https://example.com",
        title: "Example"
      } as chrome.tabs.Tab
    )

    expect(handled).toBe(true)
    expect(toggleTabProtection).toHaveBeenCalledWith(
      42,
      "https://example.com",
      "Example",
      "freeze"
    )
  })

  it("resolves active tab when command event omits tab and ignores non-http URLs", async () => {
    vi.mocked(getActiveTab).mockResolvedValue({
      id: 7,
      url: "chrome://settings",
      title: "Settings"
    } as chrome.tabs.Tab)

    const handled = await handleExtensionCommand(
      EXTENSION_COMMANDS.TOGGLE_FREEZE_ACTIVE_TAB
    )

    expect(handled).toBe(false)
    expect(toggleTabProtection).not.toHaveBeenCalled()
  })
})
