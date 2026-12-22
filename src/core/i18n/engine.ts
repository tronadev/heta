import rosetta from "rosetta"

import { DEFAULT_LOCALE, type SupportedLocale } from "./locales"
import type {
  TranslationDictionary,
  TranslationParams,
  Translator
} from "./types"

export interface I18nEngine extends Translator {
  setLocale: (locale: SupportedLocale) => void
  registerDictionary: (
    locale: SupportedLocale,
    dictionary: TranslationDictionary
  ) => void
  hasLocale: (locale: SupportedLocale) => boolean
  getLocale: () => SupportedLocale
}

const pluralRulesCache = new Map<string, Intl.PluralRules>()

const getPluralCategory = (
  locale: SupportedLocale,
  count: number
): Intl.LDMLPluralRule => {
  let rules = pluralRulesCache.get(locale)
  if (!rules) {
    try {
      rules = new Intl.PluralRules(locale)
    } catch {
      rules = new Intl.PluralRules(DEFAULT_LOCALE)
    }
    pluralRulesCache.set(locale, rules)
  }
  return rules.select(count)
}

/**
 * Creates a standalone rosetta-backed translation engine with:
 * - Explicit fallback chain: active locale -> fallback locale -> key
 * - Standards-based pluralization via Intl.PluralRules
 * - Zero dependency on React, DOM, or browser APIs
 */
export const createI18nEngine = (options: {
  initialLocale?: SupportedLocale
  fallbackLocale?: SupportedLocale
  dictionaries?: Partial<Record<SupportedLocale, TranslationDictionary>>
}): I18nEngine => {
  const fallbackLocale = options.fallbackLocale ?? DEFAULT_LOCALE
  let currentLocale: SupportedLocale = options.initialLocale ?? fallbackLocale
  const loadedLocales = new Set<SupportedLocale>()
  const instance = rosetta()

  if (options.dictionaries) {
    for (const [locale, dict] of Object.entries(options.dictionaries)) {
      if (dict) {
        instance.set(locale, dict)
        loadedLocales.add(locale as SupportedLocale)
      }
    }
  }

  instance.locale(currentLocale)

  const translate = (
    key: string,
    params?: TranslationParams,
    localeOverride?: SupportedLocale
  ): string => {
    const target = localeOverride ?? currentLocale
    const value = instance.t(key, params, target)
    if (typeof value === "string" && value.length > 0) {
      return value
    }

    if (target !== fallbackLocale) {
      const fallbackValue = instance.t(key, params, fallbackLocale)
      if (typeof fallbackValue === "string" && fallbackValue.length > 0) {
        return fallbackValue
      }
    }

    return key
  }

  const translatePlural = (
    baseKey: string,
    count: number,
    params?: TranslationParams
  ): string => {
    const mergedParams: TranslationParams = { count, ...params }
    const category = getPluralCategory(currentLocale, count)
    const activeKey = `${baseKey}.${category}`

    const primary = instance.t(activeKey, mergedParams, currentLocale)
    if (typeof primary === "string" && primary.length > 0) {
      return primary
    }

    const activeOther = instance.t(
      `${baseKey}.other`,
      mergedParams,
      currentLocale
    )
    if (typeof activeOther === "string" && activeOther.length > 0) {
      return activeOther
    }

    if (currentLocale !== fallbackLocale) {
      const fallbackCat = getPluralCategory(fallbackLocale, count)
      const fallbackPrimary = instance.t(
        `${baseKey}.${fallbackCat}`,
        mergedParams,
        fallbackLocale
      )
      if (typeof fallbackPrimary === "string" && fallbackPrimary.length > 0) {
        return fallbackPrimary
      }

      const fallbackOther = instance.t(
        `${baseKey}.other`,
        mergedParams,
        fallbackLocale
      )
      if (typeof fallbackOther === "string" && fallbackOther.length > 0) {
        return fallbackOther
      }
    }

    return baseKey
  }

  return {
    get locale() {
      return currentLocale
    },
    getLocale: () => currentLocale,
    setLocale: (locale: SupportedLocale) => {
      currentLocale = locale
      instance.locale(locale)
    },
    registerDictionary: (
      locale: SupportedLocale,
      dictionary: TranslationDictionary
    ) => {
      instance.set(locale, dictionary)
      loadedLocales.add(locale)
    },
    hasLocale: (locale: SupportedLocale) => loadedLocales.has(locale),
    t: (key: string, params?: TranslationParams) => translate(key, params),
    tPlural: translatePlural
  }
}
