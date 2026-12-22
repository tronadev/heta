import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react"

import { getBrowserUILanguage } from "../browser/i18n"
import { subscribeStorageKey } from "../storage/extensionStorage"
import { STORAGE_KEYS } from "../storage/keys"
import {
  DEFAULT_LOCALE,
  DEFAULT_LOCALE_PREFERENCE,
  getEnabledLocales,
  isLocalePreference,
  resolveEffectiveLocale,
  type LocaleDefinition,
  type LocalePreference,
  type SupportedLocale
} from "./locales"
import {
  applyLocaleToDocument,
  readCachedLocalePreference,
  writeCachedLocalePreference
} from "./preference"
import type { TranslationParams, Translator } from "./types"
import {
  getUiI18nEngine,
  loadUiLocaleDictionary,
  switchUiLocalePreference
} from "./uiRuntime"

export interface I18nContextValue extends Translator {
  preference: LocalePreference
  browserLanguage: string
  browserResolvedLocale: SupportedLocale
  availableLocales: LocaleDefinition[]
  setPreference: (next: LocalePreference) => Promise<void>
}

const I18nContext = createContext<I18nContextValue | null>(null)

export interface I18nProviderProps {
  children: ReactNode
  initialPreference?: LocalePreference
  initialLocale?: SupportedLocale
}

export const I18nProvider = ({
  children,
  initialPreference,
  initialLocale
}: I18nProviderProps) => {
  const engine = getUiI18nEngine()
  const browserLanguage = useMemo(() => getBrowserUILanguage(), [])
  const browserResolvedLocale = useMemo(
    () => resolveEffectiveLocale("auto", browserLanguage),
    [browserLanguage]
  )
  const availableLocales = useMemo(() => getEnabledLocales(), [])

  const [preference, setPreferenceState] = useState<LocalePreference>(
    () => initialPreference ?? readCachedLocalePreference()
  )
  const [locale, setLocaleState] = useState<SupportedLocale>(() => {
    const resolved =
      initialLocale ??
      resolveEffectiveLocale(
        initialPreference ?? readCachedLocalePreference(),
        browserLanguage
      )
    return engine.hasLocale(resolved) ? resolved : DEFAULT_LOCALE
  })
  // Version counter ensures React re-renders consumers after dictionary swaps
  const [revision, setRevision] = useState(0)

  const applyLocaleState = useCallback(
    async (nextPref: LocalePreference) => {
      const normalized = isLocalePreference(nextPref)
        ? nextPref
        : DEFAULT_LOCALE_PREFERENCE
      const resolved = resolveEffectiveLocale(normalized, browserLanguage)
      await loadUiLocaleDictionary(resolved)
      engine.setLocale(engine.hasLocale(resolved) ? resolved : DEFAULT_LOCALE)
      applyLocaleToDocument(engine.getLocale())
      writeCachedLocalePreference(normalized)
      setPreferenceState(normalized)
      setLocaleState(engine.getLocale())
      setRevision((prev) => prev + 1)
    },
    [browserLanguage, engine]
  )

  useEffect(() => {
    return subscribeStorageKey<unknown>(
      STORAGE_KEYS.LOCALE_PREFERENCE,
      (nextValue) => {
        const nextPref = isLocalePreference(nextValue)
          ? nextValue
          : DEFAULT_LOCALE_PREFERENCE
        void applyLocaleState(nextPref)
      }
    )
  }, [applyLocaleState])

  const setPreference = useCallback(
    async (next: LocalePreference) => {
      const resolved = await switchUiLocalePreference(next)
      setPreferenceState(next)
      setLocaleState(resolved)
      setRevision((prev) => prev + 1)
    },
    []
  )

  const t = useCallback(
    (key: string, params?: TranslationParams) => {
      void revision
      return engine.t(key, params)
    },
    [engine, revision]
  )

  const tPlural = useCallback(
    (baseKey: string, count: number, params?: TranslationParams) => {
      void revision
      return engine.tPlural(baseKey, count, params)
    },
    [engine, revision]
  )

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      preference,
      browserLanguage,
      browserResolvedLocale,
      availableLocales,
      t,
      tPlural,
      setPreference
    }),
    [
      availableLocales,
      browserLanguage,
      browserResolvedLocale,
      locale,
      preference,
      setPreference,
      t,
      tPlural
    ]
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export const useI18n = (): I18nContextValue => {
  const ctx = useContext(I18nContext)
  if (!ctx) {
    const engine = getUiI18nEngine()
    const browserLanguage = getBrowserUILanguage()
    return {
      locale: engine.getLocale(),
      preference: DEFAULT_LOCALE_PREFERENCE,
      browserLanguage,
      browserResolvedLocale: resolveEffectiveLocale("auto", browserLanguage),
      availableLocales: getEnabledLocales(),
      t: engine.t,
      tPlural: engine.tPlural,
      setPreference: async (next) => {
        await switchUiLocalePreference(next)
      }
    }
  }
  return ctx
}

export const useTranslation = () => {
  const { locale, t, tPlural } = useI18n()
  return { locale, t, tPlural }
}
