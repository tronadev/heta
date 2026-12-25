import type { InstanceOpenMode, TabGroupColor } from "../types/app"

export const INSTANCE_COLORS = [
  "#0f766e",
  "#0ea5e9",
  "#ea580c",
  "#ca8a04",
  "#7c3aed",
  "#dc2626",
  "#16a34a",
  "#2563eb",
  "#9333ea",
  "#475569"
] as const

export const INSTANCE_ICONS = [
  "grid",
  "briefcase",
  "home",
  "code",
  "bookmark",
  "shopping-bag",
  "gamepad-2",
  "music-2",
  "camera",
  "star"
] as const

export type InstanceColor = (typeof INSTANCE_COLORS)[number]
export type InstanceIconId = (typeof INSTANCE_ICONS)[number]

export const DEFAULT_INSTANCE_COLOR: InstanceColor = INSTANCE_COLORS[0]
export const DEFAULT_INSTANCE_ICON: InstanceIconId = INSTANCE_ICONS[0]
export const DEFAULT_INSTANCE_OPEN_MODE: InstanceOpenMode = "append"

export const isValidInstanceOpenMode = (
  value: unknown
): value is InstanceOpenMode =>
  value === "append" ||
  value === "replace" ||
  value === "group" ||
  value === "new-window"

/**
 * Maps legacy v1.1.0 MUI icon names to v2.0.0 Lucide icon IDs.
 */
export const LEGACY_INSTANCE_ICON_MAP: Record<string, InstanceIconId> = {
  WorkspacesIcon: "grid",
  WorkIcon: "briefcase",
  HomeIcon: "home",
  CodeIcon: "code",
  SchoolIcon: "bookmark",
  ShoppingCartIcon: "shopping-bag",
  SportsEsportsIcon: "gamepad-2",
  MusicNoteIcon: "music-2",
  DesignServicesIcon: "camera",
  LocalCafeIcon: "star"
}

export const normalizeInstanceIcon = (icon?: string): InstanceIconId => {
  if (!icon) return DEFAULT_INSTANCE_ICON
  if ((INSTANCE_ICONS as readonly string[]).includes(icon)) {
    return icon as InstanceIconId
  }
  return LEGACY_INSTANCE_ICON_MAP[icon] ?? DEFAULT_INSTANCE_ICON
}

/**
 * Maps legacy v1.1.0 Material palette hex colors to the closest v2.0.0 swatch.
 */
export const LEGACY_INSTANCE_COLOR_MAP: Record<string, InstanceColor> = {
  "#000000": "#475569",
  "#1976d2": "#2563eb",
  "#42a5f5": "#0ea5e9",
  "#66bb6a": "#16a34a",
  "#ef5350": "#dc2626",
  "#ffa726": "#ea580c",
  "#ab47bc": "#9333ea",
  "#26c6da": "#0f766e",
  "#ec407a": "#dc2626",
  "#8d6e63": "#475569",
  "#78909c": "#475569",
  "#5c6bc0": "#7c3aed",
  "#ffee58": "#ca8a04",
  "#d4e157": "#16a34a",
  "#29b6f6": "#0ea5e9",
  "#7e57c2": "#7c3aed",
  "#ffca28": "#ca8a04"
}

/**
 * Remaps known legacy v1.1.0 hex colors to v2.0.0 palette swatches while
 * preserving v2 swatches and arbitrary custom hex values untouched.
 */
export const normalizeLegacyInstanceColor = (color?: string): string => {
  if (!color) return DEFAULT_INSTANCE_COLOR
  return LEGACY_INSTANCE_COLOR_MAP[color.toLowerCase()] ?? color
}

const INSTANCE_COLOR_TO_TAB_GROUP_COLOR: Record<string, TabGroupColor> = {
  "#0f766e": "cyan",
  "#0ea5e9": "blue",
  "#ea580c": "orange",
  "#ca8a04": "yellow",
  "#7c3aed": "purple",
  "#dc2626": "red",
  "#16a34a": "green",
  "#2563eb": "blue",
  "#9333ea": "purple",
  "#475569": "grey"
}

export const mapInstanceColorToTabGroupColor = (
  hex?: string
): TabGroupColor => {
  if (!hex) return "cyan"
  const normalized = normalizeLegacyInstanceColor(hex)
  return INSTANCE_COLOR_TO_TAB_GROUP_COLOR[normalized.toLowerCase()] ?? "grey"
}
