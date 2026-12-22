export type SupportedLocale =
  | "en"
  | "vi"
  | "ja"
  | "ko"
  | "zh-CN"
  | "zh-TW"
  | "ru"
  | "fr"
  | "de"
  | "es"

export type LocalePreference = "auto" | SupportedLocale

export const DEFAULT_LOCALE: SupportedLocale = "en"
export const DEFAULT_LOCALE_PREFERENCE: LocalePreference = "auto"

export interface LocaleDefinition {
  /** Canonical BCP-47 locale ID used internally and in <html lang> / Intl APIs */
  id: SupportedLocale
  /** Chrome / Edge / Firefox _locales folder name */
  chromeLocale: string
  /** Native endonym displayed in the language selector */
  nativeName: string
  /** Whether dictionaries and _locales are complete and exposed in the UI */
  enabled: boolean
}

export const LOCALE_REGISTRY: readonly LocaleDefinition[] = [
  { id: "en", chromeLocale: "en", nativeName: "English", enabled: true },
  { id: "vi", chromeLocale: "vi", nativeName: "Tiếng Việt", enabled: true },
  { id: "ja", chromeLocale: "ja", nativeName: "日本語", enabled: false },
  { id: "ko", chromeLocale: "ko", nativeName: "한국어", enabled: false },
  {
    id: "zh-CN",
    chromeLocale: "zh_CN",
    nativeName: "简体中文",
    enabled: false
  },
  {
    id: "zh-TW",
    chromeLocale: "zh_TW",
    nativeName: "繁體中文",
    enabled: false
  },
  { id: "ru", chromeLocale: "ru", nativeName: "Русский", enabled: false },
  { id: "fr", chromeLocale: "fr", nativeName: "Français", enabled: false },
  { id: "de", chromeLocale: "de", nativeName: "Deutsch", enabled: false },
  { id: "es", chromeLocale: "es", nativeName: "Español", enabled: false }
] as const

export const LOCALE_MAP: Record<SupportedLocale, LocaleDefinition> =
  LOCALE_REGISTRY.reduce(
    (acc, def) => {
      acc[def.id] = def
      return acc
    },
    {} as Record<SupportedLocale, LocaleDefinition>
  )

export const getEnabledLocales = (): LocaleDefinition[] =>
  LOCALE_REGISTRY.filter((def) => def.enabled)

export const isSupportedLocale = (value: unknown): value is SupportedLocale =>
  typeof value === "string" &&
  Object.prototype.hasOwnProperty.call(LOCALE_MAP, value)

export const isEnabledLocale = (value: unknown): value is SupportedLocale =>
  isSupportedLocale(value) && LOCALE_MAP[value].enabled

export const isLocalePreference = (value: unknown): value is LocalePreference =>
  value === "auto" || isSupportedLocale(value)

/**
 * Resolves any raw BCP-47 or Chrome locale string (e.g. "vi_VN", "zh-HK", "en-GB")
 * to the closest supported locale. When `onlyEnabled` is true (default),
 * locales whose dictionaries are not yet shipped fall back to `DEFAULT_LOCALE`.
 */
export const resolveSupportedLocale = (
  raw?: string | null,
  options: { onlyEnabled?: boolean } = {}
): SupportedLocale => {
  const onlyEnabled = options.onlyEnabled ?? true
  if (!raw || typeof raw !== "string") {
    return DEFAULT_LOCALE
  }

  const normalized = raw.trim().replace(/_/g, "-").toLowerCase()
  if (!normalized) {
    return DEFAULT_LOCALE
  }

  const pick = (candidate: SupportedLocale): SupportedLocale => {
    if (!onlyEnabled || LOCALE_MAP[candidate].enabled) {
      return candidate
    }
    return DEFAULT_LOCALE
  }

  // Exact matches (case-insensitive)
  for (const def of LOCALE_REGISTRY) {
    if (def.id.toLowerCase() === normalized) {
      return pick(def.id)
    }
  }

  // Chinese script/region rules
  if (normalized === "zh" || normalized.startsWith("zh-")) {
    if (
      normalized.includes("hant") ||
      normalized.startsWith("zh-tw") ||
      normalized.startsWith("zh-hk") ||
      normalized.startsWith("zh-mo")
    ) {
      return pick("zh-TW")
    }
    return pick("zh-CN")
  }

  // Language prefix match
  const baseLang = normalized.split("-")[0]
  const prefixMatch = LOCALE_REGISTRY.find(
    (def) => def.id.toLowerCase().split("-")[0] === baseLang
  )
  if (prefixMatch) {
    return pick(prefixMatch.id)
  }

  return DEFAULT_LOCALE
}

export const resolveEffectiveLocale = (
  preference: LocalePreference,
  browserLanguage: string
): SupportedLocale => {
  if (preference !== "auto" && isEnabledLocale(preference)) {
    return preference
  }
  return resolveSupportedLocale(browserLanguage, { onlyEnabled: true })
}
