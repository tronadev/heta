import { describe, expect, it } from "vitest"

import {
  getEnabledLocales,
  LOCALE_REGISTRY,
  resolveEffectiveLocale,
  resolveSupportedLocale
} from "./locales"

describe("i18n locale registry & resolver", () => {
  it("registers all 10 target long-term locales", () => {
    const ids = LOCALE_REGISTRY.map((l) => l.id)
    expect(ids).toEqual([
      "en",
      "vi",
      "ja",
      "ko",
      "zh-CN",
      "zh-TW",
      "ru",
      "fr",
      "de",
      "es"
    ])
  })

  it("exposes en and vi as currently enabled locales", () => {
    expect(getEnabledLocales().map((l) => l.id)).toEqual(["en", "vi"])
  })

  it("normalizes Chinese script and region tags accurately", () => {
    expect(resolveSupportedLocale("zh", { onlyEnabled: false })).toBe("zh-CN")
    expect(resolveSupportedLocale("zh_SG", { onlyEnabled: false })).toBe("zh-CN")
    expect(resolveSupportedLocale("zh-Hans-CN", { onlyEnabled: false })).toBe(
      "zh-CN"
    )
    expect(resolveSupportedLocale("zh-HK", { onlyEnabled: false })).toBe("zh-TW")
    expect(resolveSupportedLocale("zh_TW", { onlyEnabled: false })).toBe("zh-TW")
    expect(resolveSupportedLocale("zh-Hant", { onlyEnabled: false })).toBe(
      "zh-TW"
    )
  })

  it("falls back disabled or unsupported locales to English by default", () => {
    expect(resolveSupportedLocale("vi_VN")).toBe("vi")
    expect(resolveSupportedLocale("ja-JP")).toBe("en")
    expect(resolveSupportedLocale("pt-BR")).toBe("en")
    expect(resolveSupportedLocale("")).toBe("en")
  })

  it("resolves effective locale honoring manual preference over browser language", () => {
    expect(resolveEffectiveLocale("vi", "en-US")).toBe("vi")
    expect(resolveEffectiveLocale("en", "vi-VN")).toBe("en")
    expect(resolveEffectiveLocale("auto", "vi-VN")).toBe("vi")
    expect(resolveEffectiveLocale("auto", "fr-FR")).toBe("en")
  })
})
