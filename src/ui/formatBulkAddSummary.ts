import type { ToastTone } from "./Toast"

export interface BulkAddSummaryLabels {
  formatDuplicate?: (count: number) => string
  formatInvalid?: (count: number) => string
  /** Locale-owned full sentences: no word-order assumptions in the helper. */
  formatAllAdded?: (count: number) => string
  formatPartialAdded?: (count: number, skipped: string) => string
  formatNoneAdded?: (skipped: string) => string
}

export interface BulkAddSummaryInput {
  /** English fallback only; ignored when `labels` formatters are provided. */
  actionVerb?: string
  entityLabel?: string
  addedCount: number
  duplicateCount: number
  invalidCount: number
  labels?: BulkAddSummaryLabels
}

export interface BulkAddSummaryResult {
  tone: ToastTone
  message: string
}

export const formatBulkAddSummary = ({
  actionVerb = "Added",
  entityLabel = "item(s)",
  addedCount,
  duplicateCount,
  invalidCount,
  labels
}: BulkAddSummaryInput): BulkAddSummaryResult | null => {
  const skippedParts: string[] = []
  if (duplicateCount > 0) {
    skippedParts.push(
      labels?.formatDuplicate
        ? labels.formatDuplicate(duplicateCount)
        : `${duplicateCount} duplicate(s)`
    )
  }
  if (invalidCount > 0) {
    skippedParts.push(
      labels?.formatInvalid
        ? labels.formatInvalid(invalidCount)
        : `${invalidCount} invalid`
    )
  }

  if (addedCount > 0 && skippedParts.length === 0) {
    return {
      tone: "success",
      message: labels?.formatAllAdded
        ? labels.formatAllAdded(addedCount)
        : `${actionVerb} ${addedCount} ${entityLabel}.`
    }
  }

  if (addedCount > 0) {
    const skipped = skippedParts.join(" · ")
    return {
      tone: "info",
      message: labels?.formatPartialAdded
        ? labels.formatPartialAdded(addedCount, skipped)
        : `${actionVerb} ${addedCount} · ${skipped}.`
    }
  }

  if (skippedParts.length > 0) {
    const skipped = skippedParts.join(", ")
    return {
      tone: "error",
      message: labels?.formatNoneAdded
        ? labels.formatNoneAdded(skipped)
        : `No ${entityLabel} added: ${skipped}.`
    }
  }

  return null
}
