import { describe, expect, it } from "vitest"

import {
  getEnabledLocales,
  LOCALE_REGISTRY,
  resolveEffectiveLocale,
  resolveSupportedLocale
} from "./locales"

describe("i18n locale registry & resolver", () => {
  it("registers and enables all 10 target locales", () => {
    const expectedIds = [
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
    ]
    expect(LOCALE_REGISTRY.map((l) => l.id)).toEqual(expectedIds)
    expect(getEnabledLocales().map((l) => l.id)).toEqual(expectedIds)
  })

  it("normalizes Chinese script and region tags accurately", () => {
    expect(resolveSupportedLocale("zh")).toBe("zh-CN")
    expect(resolveSupportedLocale("zh_SG")).toBe("zh-CN")
    expect(resolveSupportedLocale("zh-Hans-CN")).toBe("zh-CN")
    expect(resolveSupportedLocale("zh-HK")).toBe("zh-TW")
    expect(resolveSupportedLocale("zh_TW")).toBe("zh-TW")
    expect(resolveSupportedLocale("zh-Hant")).toBe("zh-TW")
  })

  it("resolves supported regional variants and falls back unsupported locales to English", () => {
    expect(resolveSupportedLocale("vi_VN")).toBe("vi")
    expect(resolveSupportedLocale("ja-JP")).toBe("ja")
    expect(resolveSupportedLocale("ko-KR")).toBe("ko")
    expect(resolveSupportedLocale("ru-RU")).toBe("ru")
    expect(resolveSupportedLocale("fr-CA")).toBe("fr")
    expect(resolveSupportedLocale("de-AT")).toBe("de")
    expect(resolveSupportedLocale("es-MX")).toBe("es")
    expect(resolveSupportedLocale("pt-BR")).toBe("en")
    expect(resolveSupportedLocale("")).toBe("en")
  })

  it("resolves effective locale honoring manual preference over browser language", () => {
    expect(resolveEffectiveLocale("vi", "en-US")).toBe("vi")
    expect(resolveEffectiveLocale("en", "vi-VN")).toBe("en")
    expect(resolveEffectiveLocale("auto", "vi-VN")).toBe("vi")
    expect(resolveEffectiveLocale("auto", "fr-FR")).toBe("fr")
    expect(resolveEffectiveLocale("auto", "pt-BR")).toBe("en")
  })
})
