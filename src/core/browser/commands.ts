import {
  EXTENSION_COMMAND_META,
  EXTENSION_COMMANDS,
  type ExtensionCommandId
} from "../constants/shortcuts"
import { toggleTabProtection } from "../freeze-tab"
import { getActiveTab } from "./tabsApi"

export interface ExtensionCommandEntry {
  name: string
  title: string
  description: string
  shortcut: string
}

export interface OpenShortcutSettingsResult {
  opened: boolean
  method: "native" | "tab" | "unsupported"
  url?: string
}

interface CommandsApiWithOptionalSettings {
  getAll?: () => Promise<chrome.commands.Command[]>
  openShortcutSettings?: () => Promise<void>
  onCommand?: chrome.events.Event<(command: string, tab?: chrome.tabs.Tab) => void>
}

const getCommandsApi = (): CommandsApiWithOptionalSettings | undefined => {
  if (typeof chrome !== "undefined" && chrome.commands) {
    return chrome.commands as CommandsApiWithOptionalSettings
  }
  return (
    globalThis as { browser?: { commands?: CommandsApiWithOptionalSettings } }
  ).browser?.commands
}

const isFirefoxBrowser = (): boolean => {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : ""
  return /firefox/i.test(ua)
}

const isKnownCommandId = (name: string): name is ExtensionCommandId =>
  Object.prototype.hasOwnProperty.call(EXTENSION_COMMAND_META, name)

/**
 * Resolve the browser's extension shortcuts management URL on Chromium browsers.
 * Returns null when running in Firefox (which uses native openShortcutSettings).
 */
export const getShortcutSettingsUrl = (): string | null => {
  if (isFirefoxBrowser()) return null
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : ""
  if (/edg\//i.test(ua)) return "edge://extensions/shortcuts"
  return "chrome://extensions/shortcuts"
}

/**
 * Resolve a URL users can paste manually when automatic opening fails.
 */
export const getManualShortcutSettingsUrl = (): string | null =>
  isFirefoxBrowser() ? "about:addons" : getShortcutSettingsUrl()

/**
 * Fetch live extension commands from the browser with friendly metadata fallbacks.
 */
export const getAllExtensionCommands = async (): Promise<
  ExtensionCommandEntry[]
> => {
  const commandsApi = getCommandsApi()
  if (!commandsApi?.getAll) {
    return []
  }

  try {
    const rawCommands = await commandsApi.getAll()
    const seen = new Set<string>()
    const entries: ExtensionCommandEntry[] = []

    for (const cmd of rawCommands) {
      if (!cmd.name) continue
      seen.add(cmd.name)

      const meta = isKnownCommandId(cmd.name)
        ? EXTENSION_COMMAND_META[cmd.name]
        : undefined

      entries.push({
        name: cmd.name,
        title: meta?.title || cmd.description || cmd.name,
        description:
          meta?.description || cmd.description || "Browser extension command",
        shortcut: cmd.shortcut?.trim() || ""
      })
    }

    // Ensure known commands are always represented even if a browser omits one
    for (const meta of Object.values(EXTENSION_COMMAND_META)) {
      if (!seen.has(meta.name)) {
        entries.push({
          name: meta.name,
          title: meta.title,
          description: meta.description,
          shortcut: ""
        })
      }
    }

    return entries
  } catch (error) {
    console.error("Failed to read extension commands", error)
    return []
  }
}

/**
 * Open the browser's native extension shortcut configuration UI.
 * - Firefox: calls commands.openShortcutSettings().
 * - Chrome/Edge: opens chrome://extensions/shortcuts (or edge://extensions/shortcuts).
 */
export const openExtensionShortcutSettings =
  async (): Promise<OpenShortcutSettingsResult> => {
    const commandsApi = getCommandsApi()

    if (typeof commandsApi?.openShortcutSettings === "function") {
      try {
        await commandsApi.openShortcutSettings()
        return { opened: true, method: "native" }
      } catch (error) {
        console.error("Failed to open native shortcut settings", error)
      }
    }

    const url = getShortcutSettingsUrl()
    if (
      url &&
      typeof chrome !== "undefined" &&
      typeof chrome.tabs?.create === "function"
    ) {
      try {
        await chrome.tabs.create({ url })
        return { opened: true, method: "tab", url }
      } catch (error) {
        console.error("Failed to open shortcut settings tab", error)
        return { opened: false, method: "tab", url }
      }
    }

    return {
      opened: false,
      method: "unsupported",
      url: getManualShortcutSettingsUrl() ?? undefined
    }
  }

/**
 * Execute a registered extension command.
 * Keeps background.ts decoupled from feature-specific command logic.
 */
export const handleExtensionCommand = async (
  command: string,
  tab?: chrome.tabs.Tab
): Promise<boolean> => {
  if (command === EXTENSION_COMMANDS.TOGGLE_FREEZE_ACTIVE_TAB) {
    const targetTab = tab?.id ? tab : await getActiveTab()
    const tabId = targetTab?.id
    const url = targetTab?.url || ""

    if (!tabId || !/^https?:\/\//i.test(url)) {
      return false
    }

    const result = await toggleTabProtection(
      tabId,
      url,
      targetTab?.title || "",
      "freeze"
    )
    return result.success
  }

  return false
}

/**
 * Register the global chrome.commands.onCommand listener if supported.
 */
export const registerCommandListener = (): void => {
  const commandsApi = getCommandsApi()
  if (!commandsApi?.onCommand) return

  commandsApi.onCommand.addListener((command, tab) => {
    void handleExtensionCommand(command, tab)
  })
}
