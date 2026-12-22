import type { LocalizedMessage } from "../i18n/types"

export interface BatchUrlState {
  urlPattern: string
  startId: string
  endId: string
  generatedUrls: string[]
  batchSize: number
  currentOpenIndex: number
  expanded: boolean
}

export interface BlockedDomain {
  id: string
  domain: string
  enabled?: boolean
  modifiedAt: string
}

export interface RedirectRule {
  id: string
  fromUrl: string
  toUrl: string
  enabled?: boolean
  preservePath?: boolean
  modifiedAt: string
}

export type InstanceOpenMode = "append" | "replace" | "group" | "new-window"

export type TabGroupColor =
  | "grey"
  | "blue"
  | "red"
  | "yellow"
  | "green"
  | "pink"
  | "purple"
  | "cyan"
  | "orange"

export interface InstanceTabGroup {
  id: string
  title: string
  color: TabGroupColor
  collapsed?: boolean
}

export interface InstanceTab {
  id?: number
  title: string
  url: string
  groupId: number | null
  groupKey?: string | null
  pinned?: boolean
}

export interface InstanceRecord {
  id: string
  name: string
  color: string
  icon: string
  tabs: InstanceTab[]
  groups?: InstanceTabGroup[]
  createdAt: string
  modifiedAt: string
  lastSavedAt: string | null
  lastOpenedAt: string | null
}

export interface InstanceOperationResult<T = undefined>
  extends LocalizedMessage {
  success: boolean
  message: string
  tabCount?: number
  data?: T
}

export interface PersistedCurrentState {
  batchUrl: BatchUrlState
  exportFormat: string
  blockedDomains: BlockedDomain[]
  redirectRules: RedirectRule[]
}

export type ProfileScopeId =
  | "batchUrl"
  | "extractor"
  | "blockSite"
  | "redirect"
  | "instances"

export type ProfileScopeSelection = Record<ProfileScopeId, boolean>

export interface ProfileData extends Partial<PersistedCurrentState> {
  instances?: InstanceRecord[]
  instanceOpenMode?: InstanceOpenMode
  instanceAppendMode?: boolean
}

export interface ProfileOperationResult<T = undefined>
  extends LocalizedMessage {
  success: boolean
  message: string
  data?: T
}

export interface ProfileRecord {
  id: string
  name: string
  description: string
  data: ProfileData
  modifiedAt: string
}

export interface TabSummary {
  id: number
  title: string
  url: string
  index?: number
  groupId?: number | null
  pinned?: boolean
}

export interface CopyDownloadResult {
  success: boolean
  message?: string
}

export type ThemePreference = "system" | "light" | "dark"
export const DEFAULT_THEME_PREFERENCE: ThemePreference = "system"

export type ContextMenuDisplayMode = "cascading" | "flat"
export type ContextMenuDisplayModeExtended = "cascading" | "flat" | "hidden"

export interface ContextMenuSettings {
  instanceSection: ContextMenuDisplayMode
  protectCurrentTab: ContextMenuDisplayMode
  openUrl: ContextMenuDisplayModeExtended
  openSelection: ContextMenuDisplayModeExtended
}

export const DEFAULT_CONTEXT_MENU_SETTINGS: ContextMenuSettings = {
  instanceSection: "flat",
  protectCurrentTab: "cascading",
  openUrl: "cascading",
  openSelection: "cascading"
}

export const DEFAULT_EXPORT_FORMAT = "<url>"

export const createDefaultBatchUrlState = (): BatchUrlState => ({
  urlPattern: "",
  startId: "",
  endId: "",
  generatedUrls: [],
  batchSize: 8,
  currentOpenIndex: 0,
  expanded: true
})

export const createDefaultCurrentState = (): PersistedCurrentState => ({
  batchUrl: createDefaultBatchUrlState(),
  exportFormat: DEFAULT_EXPORT_FORMAT,
  blockedDomains: [],
  redirectRules: []
})

