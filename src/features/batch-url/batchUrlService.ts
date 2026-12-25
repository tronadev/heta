import {
  getBatchOpenMode,
  LocalizedError,
  openProtectedTab,
  openUrls,
  saveBatchOpenMode
} from "../../core"
import type { BatchInfo, BatchOpenMode, BatchValidationResult } from "./types"

export * from "./types"

/**
 * Validate batch generator inputs
 */
export const validateBatchInputs = (
  pattern: string,
  startId: string,
  endId: string
): BatchValidationResult => {
  if (!pattern.trim()) {
    return {
      valid: false,
      error: "URL pattern is required.",
      messageKey: "batchUrl.validation.patternRequired"
    }
  }

  if (!pattern.includes("{id}")) {
    return {
      valid: false,
      error: "Pattern must contain {id} placeholder.",
      messageKey: "batchUrl.validation.missingPlaceholder"
    }
  }

  const start = Number.parseInt(startId, 10)
  const end = Number.parseInt(endId, 10)

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return {
      valid: false,
      error: "Start ID and End ID must be valid numbers.",
      messageKey: "batchUrl.validation.invalidNumbers"
    }
  }

  if (start > end) {
    return {
      valid: false,
      error: "Start ID must be less than or equal to End ID.",
      messageKey: "batchUrl.validation.startGreaterThanEnd"
    }
  }

  if (end - start + 1 > 10000) {
    return {
      valid: false,
      error: "Range too large (max 10,000 URLs).",
      messageKey: "batchUrl.validation.rangeTooLarge"
    }
  }

  return { valid: true }
}

/**
 * Generate formatted URLs from pattern and range
 */
export const generateBatchUrls = (
  pattern: string,
  startId: string,
  endId: string
): string[] => {
  const validation = validateBatchInputs(pattern, startId, endId)
  if (!validation.valid) {
    throw new LocalizedError(
      validation.error ?? "Invalid batch inputs.",
      validation.messageKey,
      validation.messageParams
    )
  }

  const start = Number.parseInt(startId, 10)
  const end = Number.parseInt(endId, 10)

  const urls: string[] = []
  for (let value = start; value <= end; value += 1) {
    urls.push(pattern.replace(/{id}/g, String(value)))
  }

  return urls
}

/**
 * Calculate batch progress and stats
 */
export const calculateBatchInfo = (
  totalUrls: number,
  currentIndex: number,
  batchSize: number
): BatchInfo => {
  const safeBatchSize = Math.max(1, batchSize)
  const totalBatches = Math.ceil(totalUrls / safeBatchSize)
  const currentBatch = Math.floor(currentIndex / safeBatchSize) + 1

  return {
    totalBatches,
    currentBatch,
    urlsInNextBatch: Math.min(safeBatchSize, totalUrls - currentIndex),
    isComplete: currentIndex >= totalUrls,
    progress: totalUrls > 0 ? (currentIndex / totalUrls) * 100 : 0
  }
}

/**
 * Retrieve saved batch open mode across sessions
 */
export const loadBatchOpenMode = async (): Promise<BatchOpenMode> => {
  return getBatchOpenMode<BatchOpenMode>("normal")
}

/**
 * Persist batch open mode across sessions
 */
export const persistBatchOpenMode = async (
  mode: BatchOpenMode
): Promise<boolean> => {
  return saveBatchOpenMode<BatchOpenMode>(mode)
}

/**
 * Open a list of URLs according to the selected mode (normal, anti-redirect, freeze)
 */
export const openUrlsWithMode = async (
  urls: string[],
  mode: BatchOpenMode = "normal"
): Promise<void> => {
  if (urls.length === 0) return

  if (mode === "freeze" || mode === "anti-redirect") {
    for (const url of urls) {
      await openProtectedTab(url, mode, { active: false })
    }
  } else {
    await openUrls(urls)
  }
}

/**
 * Open a single batch slice with the specified mode
 */
export const openSingleBatchWithMode = async (
  urls: string[],
  startIndex: number,
  batchSize: number,
  mode: BatchOpenMode = "normal"
): Promise<{ newIndex: number; urlsOpened: string[]; isComplete: boolean }> => {
  const endIndex = Math.min(startIndex + batchSize, urls.length)
  const batchUrls = urls.slice(startIndex, endIndex)

  await openUrlsWithMode(batchUrls, mode)

  return {
    newIndex: endIndex,
    urlsOpened: batchUrls,
    isComplete: endIndex >= urls.length
  }
}
