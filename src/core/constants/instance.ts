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
  return INSTANCE_COLOR_TO_TAB_GROUP_COLOR[hex.toLowerCase()] ?? "grey"
}
