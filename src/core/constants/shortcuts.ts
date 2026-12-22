export interface ShortcutInfo {
  key: string
  title: string
  description: string
}

export interface ExtensionCommandMeta {
  name: string
  title: string
  description: string
}

export const EXTENSION_COMMANDS = {
  OPEN_POPUP: "_execute_action",
  TOGGLE_FREEZE_ACTIVE_TAB: "toggle-freeze-active-tab"
} as const

export type ExtensionCommandId =
  (typeof EXTENSION_COMMANDS)[keyof typeof EXTENSION_COMMANDS]

export const EXTENSION_COMMAND_META: Record<
  ExtensionCommandId,
  ExtensionCommandMeta
> = {
  [EXTENSION_COMMANDS.OPEN_POPUP]: {
    name: EXTENSION_COMMANDS.OPEN_POPUP,
    title: "Open Heta Popup",
    description: "Open the Heta - Tab Helper popup from anywhere"
  },
  [EXTENSION_COMMANDS.TOGGLE_FREEZE_ACTIVE_TAB]: {
    name: EXTENSION_COMMANDS.TOGGLE_FREEZE_ACTIVE_TAB,
    title: "Toggle Freeze (Active Tab)",
    description:
      "Lock or unlock Freeze protection on the currently active http/https tab"
  }
}

export const DEFAULT_SHORTCUTS = {
  switchWorkspace: "1",
  switchActiveTab: "2",
  prevTab: "q",
  nextTab: "w",
  closeDialog: "`"
} as const

export const APP_SHORTCUTS: ShortcutInfo[] = [
  {
    key: "1",
    title: "Switch to Workspace",
    description:
      "Switch to Workspace tools group (Batch, Extractor, Block, Redirect, Instance, Profiles)"
  },
  {
    key: "2",
    title: "Switch to Active Tab",
    description: "Switch to Active Tab tools group (Freeze, URL Editor)"
  },
  {
    key: "Q",
    title: "Previous Tab",
    description: "Navigate to the previous tab in the current mode"
  },
  {
    key: "W",
    title: "Next Tab",
    description: "Navigate to the next tab in the current mode"
  },
  {
    key: "`",
    title: "Close Dialog",
    description: "Quickly close open dialogs or modals"
  }
]
