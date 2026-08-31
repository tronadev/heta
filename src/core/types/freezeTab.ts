export type FreezeMode = "freeze" | "anti-redirect"

export interface FreezeEntry {
  tabId: number
  lockedUrl: string
  title?: string
  mode: FreezeMode
  ruleId: number
  createdAt: string
}

export type FreezeTabState = Record<string, FreezeEntry>
