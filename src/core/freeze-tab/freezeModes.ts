import type { FreezeMode, FreezeModeDefinition } from "../types"

export const FREEZE_GESTURE_WINDOW_MS = 2500
export const FREEZE_SUSPEND_AUTO_RESTORE_MS = 3500
export const FREEZE_INITIALIZING_TTL_MS = 10000

export const FREEZE_MESSAGES = {
  SET_STATE: "HETA_SET_FREEZE_STATE",
  GET_TAB_STATE: "HETA_GET_TAB_FREEZE_STATE",
  OPEN_PROTECTED_TAB: "HETA_OPEN_PROTECTED_TAB",
  USER_GESTURE: "HETA_USER_GESTURE",
  CONTEXT_MENU_TARGET: "HETA_CONTEXT_MENU_TARGET"
} as const

export const FREEZE_MODE_DEFINITIONS: readonly FreezeModeDefinition[] = [
  {
    id: "freeze",
    label: "Freeze Mode",
    shortLabel: "Freeze",
    badgeText: "F",
    badgeColor: "#f97316",
    tone: "amber",
    description: "Strict lock: Blocks link navigations, forms & redirects",
    activeStatusLabel: "Active: Full Navigation Freeze",
    openButtonLabel: "Open with Freeze",
    openDescription: "Locks tab immediately. Blocks navigations & redirects.",
    enabledToast: "Tab locked! Navigations and redirects are frozen.",
    openedToast: "New tab opened with Freeze Mode applied!"
  },
  {
    id: "anti-redirect",
    label: "Anti-Redirect",
    shortLabel: "Anti-Redirect",
    badgeText: "A",
    badgeColor: "#8b5cf6",
    tone: "violet",
    description: "Smart lock: Blocks auto-redirects, allows clicks",
    activeStatusLabel: "Active: Anti-Redirect Guard",
    openButtonLabel: "Open with Anti-Redirect",
    openDescription: "Blocks auto-redirects, allows interactive link clicks.",
    enabledToast: "Anti-Redirect enabled! Auto-redirects will be blocked.",
    openedToast: "New tab opened with Anti-Redirect Guard applied!"
  }
] as const

export const FREEZE_MODE_MAP: Record<FreezeMode, FreezeModeDefinition> = {
  freeze: FREEZE_MODE_DEFINITIONS[0],
  "anti-redirect": FREEZE_MODE_DEFINITIONS[1]
}

export const isValidFreezeMode = (value: unknown): value is FreezeMode =>
  value === "freeze" || value === "anti-redirect"
