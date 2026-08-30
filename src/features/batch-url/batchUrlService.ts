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

export const validateBatchInputs = (
  pattern: string,
  startId: string,
  endId: string
): BatchValidationResult => {
  if (!pattern.trim()) {
    return { valid: false, error: "URL pattern is required." }
  }

  if (!pattern.includes("{id}")) {
    return { valid: false, error: "Pattern must contain {id} placeholder." }
  }

  const start = Number.parseInt(startId, 10)
  const end = Number.parseInt(endId, 10)

  if (Number.isNaN(start) || Number.isNaN(end)) {
    return { valid: false, error: "Start ID and End ID must be valid numbers." }
  }

  if (start > end) {
    return { valid: false, error: "Start ID must be less than or equal to End ID." }
  }

  if (end - start + 1 > 10000) {
    return { valid: false, error: "Range too large (max 10,000 URLs)." }
  }

  return { valid: true }
}

export const generateBatchUrls = (
  pattern: string,
  startId: string,
  endId: string
): string[] => {
  const validation = validateBatchInputs(pattern, startId, endId)
  if (!validation.valid) {
    throw new Error(validation.error)
  }

  const start = Number.parseInt(startId, 10)
  const end = Number.parseInt(endId, 10)

  const urls: string[] = []
  for (let value = start; value <= end; value += 1) {
    urls.push(pattern.replace(/{id}/g, String(value)))
  }

  return urls
}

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
