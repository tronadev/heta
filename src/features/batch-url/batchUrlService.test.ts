import { describe, expect, it } from "vitest"

import {
  calculateBatchInfo,
  generateBatchUrls,
  validateBatchInputs
} from "./batchUrlService"

describe("batchUrlService", () => {
  it("validates batch inputs correctly", () => {
    expect(validateBatchInputs("", "1", "10").valid).toBe(false)
    expect(validateBatchInputs("https://example.com/no-id", "1", "10").valid).toBe(
      false
    )
    expect(validateBatchInputs("https://example.com/{id}", "10", "1").valid).toBe(
      false
    )
    expect(validateBatchInputs("https://example.com/{id}", "1", "5").valid).toBe(
      true
    )
  })

  it("generates formatted batch URLs", () => {
    const urls = generateBatchUrls("https://example.com/item/{id}", "1", "3")
    expect(urls).toEqual([
      "https://example.com/item/1",
      "https://example.com/item/2",
      "https://example.com/item/3"
    ])
  })

  it("calculates batch info and progress accurately", () => {
    const info = calculateBatchInfo(10, 5, 2)
    expect(info.totalBatches).toBe(5)
    expect(info.currentBatch).toBe(3)
    expect(info.progress).toBe(50)
    expect(info.isComplete).toBe(false)
  })
})
