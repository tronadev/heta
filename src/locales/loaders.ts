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
  }
}
