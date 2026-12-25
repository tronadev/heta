import { useCallback, useEffect, useState } from "react"

import { STORAGE_KEYS } from "../storage/keys"
import { useExtensionStorage } from "../storage/useExtensionStorage"
import { DEFAULT_THEME_PREFERENCE, type ThemePreference } from "../types"
import {
  applyThemeToDocument,
  isThemePreference,
  readCachedThemePreference,
  resolveEffectiveTheme,
  type EffectiveTheme
} from "./theme"

export interface UseThemeResult {
  theme: ThemePreference
  effectiveTheme: EffectiveTheme
  setTheme: (next: ThemePreference) => Promise<void>
  isLoading: boolean
}

export const useTheme = (): UseThemeResult => {
  const [storedTheme, setStoredTheme, { isLoading }] =
    useExtensionStorage<ThemePreference>(
      STORAGE_KEYS.THEME_PREFERENCE,
      readCachedThemePreference()
    )

  const theme: ThemePreference = isThemePreference(storedTheme)
    ? storedTheme
    : DEFAULT_THEME_PREFERENCE

  const [effectiveTheme, setEffectiveTheme] = useState<EffectiveTheme>(() =>
    resolveEffectiveTheme(theme)
  )

  useEffect(() => {
    const applied = applyThemeToDocument(theme)
    setEffectiveTheme(applied)

    if (
      theme !== "system" ||
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
    const handleChange = () => {
      setEffectiveTheme(applyThemeToDocument("system"))
    }

    if (typeof mediaQuery.addEventListener === "function") {
      mediaQuery.addEventListener("change", handleChange)
      return () => {
        mediaQuery.removeEventListener("change", handleChange)
      }
    }

    // Legacy fallback for older Safari/Firefox implementations
    if (typeof mediaQuery.addListener === "function") {
      mediaQuery.addListener(handleChange)
      return () => {
        mediaQuery.removeListener(handleChange)
      }
    }
  }, [theme])

  const setTheme = useCallback(
    async (next: ThemePreference) => {
      const normalized = isThemePreference(next)
        ? next
        : DEFAULT_THEME_PREFERENCE
      setEffectiveTheme(applyThemeToDocument(normalized))
      await setStoredTheme(normalized)
    },
    [setStoredTheme]
  )

  return {
    theme,
    effectiveTheme,
    setTheme,
    isLoading
  }
}
