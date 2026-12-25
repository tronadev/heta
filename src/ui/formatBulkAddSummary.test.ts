import { describe, expect, it } from "vitest"

import { formatBulkAddSummary } from "./formatBulkAddSummary"

describe("formatBulkAddSummary", () => {
  it("returns success when all items are added", () => {
    expect(
      formatBulkAddSummary({
        actionVerb: "Blocked",
        entityLabel: "domain(s)",
        addedCount: 3,
        duplicateCount: 0,
        invalidCount: 0
      })
    ).toEqual({
      tone: "success",
      message: "Blocked 3 domain(s)."
    })
  })

  it("returns info summary when items are partially skipped", () => {
    expect(
      formatBulkAddSummary({
        actionVerb: "Added",
        entityLabel: "redirect rule(s)",
        addedCount: 2,
        duplicateCount: 1,
        invalidCount: 3
      })
    ).toEqual({
      tone: "info",
      message: "Added 2 · 1 duplicate(s) · 3 invalid."
    })
  })

  it("returns error when nothing is added and items are skipped", () => {
    expect(
      formatBulkAddSummary({
        actionVerb: "Blocked",
        entityLabel: "domain(s)",
        addedCount: 0,
        duplicateCount: 2,
        invalidCount: 1
      })
    ).toEqual({
      tone: "error",
      message: "No domain(s) added: 2 duplicate(s), 1 invalid."
    })
  })

  it("returns null when all counts are zero", () => {
    expect(
      formatBulkAddSummary({
        actionVerb: "Added",
        entityLabel: "redirect rule(s)",
        addedCount: 0,
        duplicateCount: 0,
        invalidCount: 0
      })
    ).toBeNull()
  })
})
