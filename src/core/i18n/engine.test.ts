import { describe, expect, it } from "vitest"

import { createI18nEngine } from "./engine"
import { LocalizedError, resolveLocalizedMessage } from "./types"

describe("rosetta i18n engine", () => {
  it("translates nested keys with interpolation", () => {
    const engine = createI18nEngine({
      initialLocale: "vi",
      fallbackLocale: "en",
      dictionaries: {
        en: { greeting: { hello: "Hello, {{name}}!" } },
        vi: { greeting: { hello: "Xin chào, {{name}}!" } }
      }
    })

    expect(engine.t("greeting.hello", { name: "Heta" })).toBe(
      "Xin chào, Heta!"
    )
  })

  it("falls back to English when active locale misses a key, and to key if absent everywhere", () => {
    const engine = createI18nEngine({
      initialLocale: "vi",
      fallbackLocale: "en",
      dictionaries: {
        en: { onlyEn: "Fallback value" },
        vi: { onlyVi: "Chỉ tiếng Việt" }
      }
    })

    expect(engine.t("onlyEn")).toBe("Fallback value")
    expect(engine.t("non.existent.key")).toBe("non.existent.key")
  })

  it("supports Intl.PluralRules categories including Russian one/few/many", () => {
    const engine = createI18nEngine({
      initialLocale: "en",
      fallbackLocale: "en",
      dictionaries: {
        en: {
          tabs: {
            one: "{{count}} tab",
            other: "{{count}} tabs"
          }
        },
        vi: {
          tabs: {
            other: "{{count}} tab"
          }
        },
        ru: {
          tabs: {
            one: "{{count}} вкладка",
            few: "{{count}} вкладки",
            many: "{{count}} вкладок",
            other: "{{count}} вкладки"
          }
        }
      }
    })

    expect(engine.tPlural("tabs", 1)).toBe("1 tab")
    expect(engine.tPlural("tabs", 5)).toBe("5 tabs")

    engine.setLocale("vi")
    expect(engine.tPlural("tabs", 1)).toBe("1 tab")
    expect(engine.tPlural("tabs", 5)).toBe("5 tab")

    engine.setLocale("ru")
    expect(engine.tPlural("tabs", 1)).toBe("1 вкладка")
    expect(engine.tPlural("tabs", 3)).toBe("3 вкладки")
    expect(engine.tPlural("tabs", 5)).toBe("5 вкладок")
  })

  it("resolves LocalizedMessage descriptors with fallback message", () => {
    const engine = createI18nEngine({
      initialLocale: "vi",
      fallbackLocale: "en",
      dictionaries: {
        en: { saved: "Saved {{count}}" },
        vi: { saved: "Đã lưu {{count}}" }
      }
    })

    expect(
      resolveLocalizedMessage(
        { messageKey: "saved", messageParams: { count: 4 }, message: "Saved 4" },
        engine.t
      )
    ).toBe("Đã lưu 4")

    expect(
      resolveLocalizedMessage({ message: "Legacy fallback" }, engine.t)
    ).toBe("Legacy fallback")

    expect(
      resolveLocalizedMessage({ error: "Validation fallback" }, engine.t)
    ).toBe("Validation fallback")

    const err = new LocalizedError("Saved 2", "saved", { count: 2 })
    expect(err.message).toBe("Saved 2")
    expect(err.name).toBe("LocalizedError")
    expect(resolveLocalizedMessage(err, engine.t)).toBe("Đã lưu 2")
  })
})
