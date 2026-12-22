import type { ToastTone } from "./Toast"

export interface BulkAddSummaryLabels {
  formatDuplicate?: (count: number) => string
  formatInvalid?: (count: number) => string
  formatAllAdded?: (action: string, count: number, entity: string) => string
  formatPartialAdded?: (
    action: string,
    count: number,
    skipped: string
  ) => string
  formatNoneAdded?: (entity: string, skipped: string) => string
}

export interface BulkAddSummaryInput {
  actionVerb: string
  entityLabel: string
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
  actionVerb,
  entityLabel,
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
        ? labels.formatAllAdded(actionVerb, addedCount, entityLabel)
        : `${actionVerb} ${addedCount} ${entityLabel}.`
    }
  }

  if (addedCount > 0) {
    const skipped = skippedParts.join(" · ")
    return {
      tone: "info",
      message: labels?.formatPartialAdded
        ? labels.formatPartialAdded(actionVerb, addedCount, skipped)
        : `${actionVerb} ${addedCount} · ${skipped}.`
    }
  }

  if (skippedParts.length > 0) {
    const skipped = skippedParts.join(", ")
    return {
      tone: "error",
      message: labels?.formatNoneAdded
        ? labels.formatNoneAdded(entityLabel, skipped)
        : `No ${entityLabel} added: ${skipped}.`
    }
  }

  return null
}
