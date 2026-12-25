import type { SupportedLocale } from "../core/i18n/locales"
import type { TranslationDictionary } from "../core/i18n/types"
import { enMessages } from "./en"

export type LocaleLoader = () => Promise<TranslationDictionary>

/**
 * Dynamic lazy loaders for UI entrypoints (popup & blocked page).
 * English is bundled synchronously as the guaranteed fallback.
 */
export const UI_LOCALE_LOADERS: Partial<
  Record<SupportedLocale, LocaleLoader>
> = {
  en: async () => enMessages as unknown as TranslationDictionary,
  vi: async () => {
    const mod = await import("./vi")
    return mod.viMessages as unknown as TranslationDictionary
  },
  ja: async () => {
    const mod = await import("./ja")
    return mod.jaMessages as unknown as TranslationDictionary
  },
  ko: async () => {
    const mod = await import("./ko")
    return mod.koMessages as unknown as TranslationDictionary
  },
  "zh-CN": async () => {
    const mod = await import("./zh-CN")
    return mod.zhCNMessages as unknown as TranslationDictionary
  },
  "zh-TW": async () => {
    const mod = await import("./zh-TW")
    return mod.zhTWMessages as unknown as TranslationDictionary
  },
  ru: async () => {
    const mod = await import("./ru")
    return mod.ruMessages as unknown as TranslationDictionary
  },
  fr: async () => {
    const mod = await import("./fr")
    return mod.frMessages as unknown as TranslationDictionary
  },
  de: async () => {
    const mod = await import("./de")
    return mod.deMessages as unknown as TranslationDictionary
  },
  es: async () => {
    const mod = await import("./es")
    return mod.esMessages as unknown as TranslationDictionary
  }
}
