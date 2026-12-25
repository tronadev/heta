import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  calculateBatchInfo,
  generateBatchUrls,
  loadBatchOpenMode,
  openSingleBatchWithMode,
  openUrlsWithMode,
  persistBatchOpenMode,
  validateBatchInputs
} from "./batchUrlService"

vi.mock("../../core", () => {
  let storedMode = "normal"
  return {
    openUrls: vi.fn(async () => {}),
    openProtectedTab: vi.fn(async (url: string, mode: string) => ({
      tabId: 1,
      lockedUrl: url,
      mode
    })),
    getBatchOpenMode: vi.fn(async (def: string) => storedMode || def),
    saveBatchOpenMode: vi.fn(async (mode: string) => {
      storedMode = mode
      return true
    })
  }
})

describe("batchUrlService", () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    await persistBatchOpenMode("normal")
  })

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

  it("loads and persists batch open mode across sessions", async () => {
    expect(await loadBatchOpenMode()).toBe("normal")
    await persistBatchOpenMode("freeze")
    expect(await loadBatchOpenMode()).toBe("freeze")
    await persistBatchOpenMode("anti-redirect")
    expect(await loadBatchOpenMode()).toBe("anti-redirect")
  })

  it("opens URLs with mode correctly", async () => {
    const core = await import("../../core")
    await openUrlsWithMode(["https://a.com", "https://b.com"], "normal")
    expect(core.openUrls).toHaveBeenCalledWith(["https://a.com", "https://b.com"])

    await openUrlsWithMode(["https://c.com"], "freeze")
    expect(core.openProtectedTab).toHaveBeenCalledWith(
      "https://c.com",
      "freeze",
      { active: false }
    )
  })

  it("opens single batch slice with mode", async () => {
    const urls = ["https://1.com", "https://2.com", "https://3.com"]
    const res = await openSingleBatchWithMode(urls, 0, 2, "anti-redirect")
    expect(res.newIndex).toBe(2)
    expect(res.urlsOpened).toEqual(["https://1.com", "https://2.com"])
    expect(res.isComplete).toBe(false)
  })
})
