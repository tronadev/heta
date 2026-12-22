import { afterEach, describe, expect, it, vi } from "vitest"

import { getBrowserUILanguage, getNativeMessage } from "./i18n"

afterEach(() => {
  vi.unstubAllGlobals()
})

describe("browser i18n adapter", () => {
  it("reads UI language from chrome.i18n when available", () => {
    vi.stubGlobal("chrome", {
      i18n: {
        getUILanguage: vi.fn(() => "vi-VN")
      }
    })

    expect(getBrowserUILanguage()).toBe("vi-VN")
  })

  it("falls back to browser.i18n when chrome.i18n is absent", () => {
    vi.stubGlobal("chrome", undefined)
    vi.stubGlobal("browser", {
      i18n: {
        getUILanguage: vi.fn(() => "ja-JP"),
        getMessage: vi.fn((key: string) => `msg:${key}`)
      }
    })

    expect(getBrowserUILanguage()).toBe("ja-JP")
    expect(getNativeMessage("extName")).toBe("msg:extName")
  })

  it("returns empty string safely when getMessage is unavailable or throws", () => {
    vi.stubGlobal("chrome", {
      i18n: {
        getMessage: vi.fn(() => {
          throw new Error("boom")
        })
      }
    })

    expect(getNativeMessage("extName")).toBe("")
  })
})
