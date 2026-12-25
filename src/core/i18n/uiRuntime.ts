import { enMessages } from "../../locales/en"
import { UI_LOCALE_LOADERS } from "../../locales/loaders"
import { getBrowserUILanguage } from "../browser/i18n"
import { createI18nEngine, type I18nEngine } from "./engine"
import {
  DEFAULT_LOCALE,
  resolveEffectiveLocale,
  type LocalePreference,
  type SupportedLocale
} from "./locales"
import {
  applyLocaleToDocument,
  getStoredLocalePreference,
  readCachedLocalePreference,
  saveStoredLocalePreference,
  writeCachedLocalePreference
} from "./preference"
import type { TranslationDictionary } from "./types"

let uiEngineInstance: I18nEngine | null = null
let currentPreference: LocalePreference | null = null

export const getUiI18nEngine = (): I18nEngine => {
  if (!uiEngineInstance) {
    uiEngineInstance = createI18nEngine({
      initialLocale: DEFAULT_LOCALE,
      fallbackLocale: DEFAULT_LOCALE,
      dictionaries: {
        en: enMessages as unknown as TranslationDictionary
      }
    })
  }
  return uiEngineInstance
}

export const getUiLocalePreference = (): LocalePreference => {
  if (currentPreference === null) {
    currentPreference = readCachedLocalePreference()
  }
  return currentPreference
}

export const loadUiLocaleDictionary = async (
  locale: SupportedLocale
): Promise<void> => {
  const engine = getUiI18nEngine()
  if (engine.hasLocale(locale)) {
    return
  }

  const loader = UI_LOCALE_LOADERS[locale]
  if (!loader) {
    return
  }

  try {
    const dict = await loader()
    engine.registerDictionary(locale, dict)
  } catch (error) {
    console.error(`Failed to load UI locale dictionary for "${locale}"`, error)
  }
}

/**
 * Initializes the UI i18n runtime before React renders so the active locale
 * is ready synchronously with zero English flash.
 */
export const initI18nForUi = async (): Promise<{
  preference: LocalePreference
  locale: SupportedLocale
  browserLanguage: string
}> => {
  const engine = getUiI18nEngine()
  const browserLanguage = getBrowserUILanguage()
  const preference = await getStoredLocalePreference()
  currentPreference = preference
  writeCachedLocalePreference(preference)

  const locale = resolveEffectiveLocale(preference, browserLanguage)
  await loadUiLocaleDictionary(locale)
  engine.setLocale(locale)
  applyLocaleToDocument(locale)

  return { preference, locale, browserLanguage }
}

/**
 * Switches the active UI locale preference, persists it to storage, loads the
 * dictionary if needed, and updates document.documentElement.lang.
 */
export const switchUiLocalePreference = async (
  preference: LocalePreference
): Promise<SupportedLocale> => {
  const engine = getUiI18nEngine()
  const browserLanguage = getBrowserUILanguage()
  currentPreference = preference
  const locale = resolveEffectiveLocale(preference, browserLanguage)
  await loadUiLocaleDictionary(locale)
  engine.setLocale(locale)
  applyLocaleToDocument(locale)
  await saveStoredLocalePreference(preference)
  return locale
}
