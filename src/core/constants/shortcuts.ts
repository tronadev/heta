export interface ShortcutInfo {
  key: string
  title: string
  description: string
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
