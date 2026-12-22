import type { ToastTone } from "./Toast"

export interface BulkAddSummaryInput {
  actionVerb: string
  entityLabel: string
  addedCount: number
  duplicateCount: number
  invalidCount: number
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
  invalidCount
}: BulkAddSummaryInput): BulkAddSummaryResult | null => {
  const skippedParts: string[] = []
  if (duplicateCount > 0) {
    skippedParts.push(`${duplicateCount} duplicate(s)`)
  }
  if (invalidCount > 0) {
    skippedParts.push(`${invalidCount} invalid`)
  }

  if (addedCount > 0 && skippedParts.length === 0) {
    return {
      tone: "success",
      message: `${actionVerb} ${addedCount} ${entityLabel}.`
    }
  }

  if (addedCount > 0) {
    return {
      tone: "info",
      message: `${actionVerb} ${addedCount} · ${skippedParts.join(" · ")}.`
    }
  }

  if (skippedParts.length > 0) {
    return {
      tone: "error",
      message: `No ${entityLabel} added: ${skippedParts.join(", ")}.`
    }
  }

  return null
}
