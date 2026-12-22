import type { LocalizedMessage } from "../i18n/types"

export type FreezeMode = "freeze" | "anti-redirect"

export interface FreezeEntry {
  tabId: number
  lockedUrl: string
  title?: string
  mode: FreezeMode
  ruleId: number
  allowRuleId?: number
  createdAt: string
}

export type FreezeTabState = Record<string, FreezeEntry>

export interface FreezeModeDefinition {
  id: FreezeMode
  label: string
  shortLabel: string
  badgeText: string
  badgeColor: string
  tone: "amber" | "violet"
  description: string
  activeStatusLabel: string
  openButtonLabel: string
  openDescription: string
}

export interface FreezeOperationResult<T = void> extends LocalizedMessage {
  success: boolean
  message?: string
  data?: T
}

export interface SetFreezeStateMessage {
  type: "HETA_SET_FREEZE_STATE"
  mode: FreezeMode | null
  lockedUrl: string
}

export interface GetTabFreezeStateMessage {
  type: "HETA_GET_TAB_FREEZE_STATE"
}

export interface UserGestureMessage {
  type: "HETA_USER_GESTURE"
  timestamp: number
  isNavigationTrigger?: boolean
}

export interface ContextMenuTargetMessage {
  type: "HETA_CONTEXT_MENU_TARGET"
  anchorText: string
  linkUrl: string
  selectedText: string
  pageUrl: string
}

export interface OpenProtectedTabMessage {
  type: "HETA_OPEN_PROTECTED_TAB"
  url: string
  mode: FreezeMode
  active?: boolean
  windowId?: number
}

export type FreezeTabRuntimeMessage =
  | SetFreezeStateMessage
  | GetTabFreezeStateMessage
  | OpenProtectedTabMessage
  | UserGestureMessage
  | ContextMenuTargetMessage
