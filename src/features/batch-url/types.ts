export type BatchOpenMode = "normal" | "anti-redirect" | "freeze"

export interface BatchValidationResult {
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
