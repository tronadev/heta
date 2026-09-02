export interface AppShortcutsConfig {
  switchWorkspace: string
  switchActiveTab: string
  prevTab: string
  nextTab: string
}

export const DEFAULT_SHORTCUTS: AppShortcutsConfig = {
  switchWorkspace: "1",
  switchActiveTab: "2",
  prevTab: "q",
  nextTab: "w"
}

export const SHORTCUT_METADATA: Record<
  keyof AppShortcutsConfig,
  { title: string; description: string }
> = {
  switchWorkspace: {
    title: "Switch to Workspace",
    description: "Switch to Workspace tools group (Batch, Extractor, Block, Redirect, Instance, Profiles)"
  },
  switchActiveTab: {
    title: "Switch to Active Tab",
    description: "Switch to Active Tab tools group (Freeze, URL Editor)"
  },
  prevTab: {
    title: "Previous Tab",
    description: "Navigate to the previous tab in the current mode"
  },
  nextTab: {
    title: "Next Tab",
    description: "Navigate to the next tab in the current mode"
  }
}
