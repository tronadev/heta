import type { LocalizedMessage } from "../../core/i18n/types"

export type BatchOpenMode = "normal" | "anti-redirect" | "freeze"

export interface BatchValidationResult extends LocalizedMessage {
  valid: boolean
  error?: string
}

export interface BatchInfo {
  totalBatches: number
  currentBatch: number
  urlsInNextBatch: number
  isComplete: boolean
  progress: number
}
