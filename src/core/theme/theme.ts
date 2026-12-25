import { DEFAULT_THEME_PREFERENCE, type ThemePreference } from "../types"

export const THEME_CACHE_KEY = "heta:themePreference"
export type EffectiveTheme = "light" | "dark"

export const isThemePreference = (value: unknown): value is ThemePreference =>
  value === "system" || value === "light" || value === "dark"

export const getSystemTheme = (): EffectiveTheme => {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return "light"
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light"
}

export const resolveEffectiveTheme = (
  preference: ThemePreference
): EffectiveTheme => {
  if (preference === "dark") return "dark"
  if (preference === "light") return "light"
  return getSystemTheme()
}

export const readCachedThemePreference = (): ThemePreference => {
  try {
    if (typeof window === "undefined" || !window.localStorage) {
      return DEFAULT_THEME_PREFERENCE
    }
    const cached = window.localStorage.getItem(THEME_CACHE_KEY)
    return isThemePreference(cached) ? cached : DEFAULT_THEME_PREFERENCE
  } catch {
    return DEFAULT_THEME_PREFERENCE
  }
}

export const writeCachedThemePreference = (
  preference: ThemePreference
): void => {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(THEME_CACHE_KEY, preference)
    }
  } catch {
    // Ignore storage quota or restricted context errors
  }
}

export const applyThemeToDocument = (
  preference: ThemePreference
): EffectiveTheme => {
  const effective = resolveEffectiveTheme(preference)
  if (typeof document !== "undefined" && document.documentElement) {
    const root = document.documentElement
    root.classList.toggle("dark", effective === "dark")
    root.setAttribute("data-theme", effective)
    root.style.colorScheme = effective
  }
  writeCachedThemePreference(preference)
  return effective
}

export const applyInitialThemeFromCache = (): EffectiveTheme => {
  const cached = readCachedThemePreference()
  return applyThemeToDocument(cached)
}
