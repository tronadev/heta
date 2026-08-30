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
  modifiedAt: string
}

export interface InstanceTab {
  id?: number
  title: string
  url: string
  groupId: number | null
}

export interface InstanceRecord {
  id: string
  name: string
  color: string
  icon: string
  tabs: InstanceTab[]
  createdAt: string
  modifiedAt: string
  lastSavedAt: string | null
  lastOpenedAt: string | null
}

export interface PersistedCurrentState {
  batchUrl: BatchUrlState
  exportFormat: string
  blockedDomains: BlockedDomain[]
  redirectRules: RedirectRule[]
}

export interface ProfileData extends PersistedCurrentState {
  instances?: InstanceRecord[]
  instanceAppendMode?: boolean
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
}

export interface CopyDownloadResult {
  success: boolean
  message?: string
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
