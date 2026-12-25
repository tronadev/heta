import { getBrowserUILanguage } from "../browser/i18n"
import { getFromStorage, saveToStorage } from "../storage/extensionStorage"
import { STORAGE_KEYS } from "../storage/keys"
import {
  DEFAULT_LOCALE_PREFERENCE,
  isLocalePreference,
  resolveEffectiveLocale,
  type LocalePreference,
  type SupportedLocale
} from "./locales"

export const LOCALE_CACHE_KEY = "heta:localePreference"

export const readCachedLocalePreference = (): LocalePreference => {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return DEFAULT_LOCALE_PREFERENCE
    }
    const cached = window.localStorage.getItem(LOCALE_CACHE_KEY)
    return isLocalePreference(cached) ? cached : DEFAULT_LOCALE_PREFERENCE
  } catch {
    return DEFAULT_LOCALE_PREFERENCE
  }
}

export const writeCachedLocalePreference = (
  preference: LocalePreference
): void => {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(LOCALE_CACHE_KEY, preference)
    }
  } catch {
    // Ignore storage quota or restricted context errors
  }
}

export const applyLocaleToDocument = (locale: SupportedLocale): void => {
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = locale
  }
}

export const getStoredLocalePreference = async (): Promise<LocalePreference> => {
  const stored = await getFromStorage<unknown>(STORAGE_KEYS.LOCALE_PREFERENCE)
  return isLocalePreference(stored) ? stored : DEFAULT_LOCALE_PREFERENCE
}

export const saveStoredLocalePreference = async (
  preference: LocalePreference
): Promise<boolean> => {
  const normalized = isLocalePreference(preference)
    ? preference
    : DEFAULT_LOCALE_PREFERENCE
  writeCachedLocalePreference(normalized)
  return saveToStorage(STORAGE_KEYS.LOCALE_PREFERENCE, normalized)
}

export const resolveStoredEffectiveLocale = async (): Promise<{
  preference: LocalePreference
  locale: SupportedLocale
  browserLanguage: string
}> => {
  const browserLanguage = getBrowserUILanguage()
  const preference = await getStoredLocalePreference()
  const locale = resolveEffectiveLocale(preference, browserLanguage)
  return { preference, locale, browserLanguage }
}
