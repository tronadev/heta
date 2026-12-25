// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest"

import {
  applyInitialThemeFromCache,
  applyThemeToDocument,
  isThemePreference,
  readCachedThemePreference,
  resolveEffectiveTheme,
  THEME_CACHE_KEY
} from "./theme"

const mockMatchMedia = (matches: boolean) => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn()
    }))
  })
}

describe("theme utilities", () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.classList.remove("dark")
    document.documentElement.removeAttribute("data-theme")
    document.documentElement.style.colorScheme = ""
    mockMatchMedia(false)
  })

  it("validates theme preference values", () => {
    expect(isThemePreference("system")).toBe(true)
    expect(isThemePreference("light")).toBe(true)
    expect(isThemePreference("dark")).toBe(true)
    expect(isThemePreference("sepia")).toBe(false)
    expect(isThemePreference(null)).toBe(false)
  })

  it("resolves effective theme for light, dark, and system", () => {
    expect(resolveEffectiveTheme("light")).toBe("light")
    expect(resolveEffectiveTheme("dark")).toBe("dark")

    mockMatchMedia(false)
    expect(resolveEffectiveTheme("system")).toBe("light")

    mockMatchMedia(true)
    expect(resolveEffectiveTheme("system")).toBe("dark")
  })

  it("applies dark and light classes, data-theme, colorScheme, and localStorage cache", () => {
    expect(applyThemeToDocument("dark")).toBe("dark")
    expect(document.documentElement.classList.contains("dark")).toBe(true)
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark")
    expect(document.documentElement.style.colorScheme).toBe("dark")
    expect(window.localStorage.getItem(THEME_CACHE_KEY)).toBe("dark")

    expect(applyThemeToDocument("light")).toBe("light")
    expect(document.documentElement.classList.contains("dark")).toBe(false)
    expect(document.documentElement.getAttribute("data-theme")).toBe("light")
    expect(document.documentElement.style.colorScheme).toBe("light")
    expect(window.localStorage.getItem(THEME_CACHE_KEY)).toBe("light")
  })

  it("reads cached theme preference with safe fallback to system", () => {
    expect(readCachedThemePreference()).toBe("system")
    window.localStorage.setItem(THEME_CACHE_KEY, "invalid")
    expect(readCachedThemePreference()).toBe("system")
    window.localStorage.setItem(THEME_CACHE_KEY, "dark")
    expect(readCachedThemePreference()).toBe("dark")
  })

  it("applies initial theme synchronously from cache", () => {
    window.localStorage.setItem(THEME_CACHE_KEY, "dark")
    expect(applyInitialThemeFromCache()).toBe("dark")
    expect(document.documentElement.classList.contains("dark")).toBe(true)

    window.localStorage.setItem(THEME_CACHE_KEY, "system")
    mockMatchMedia(false)
    expect(applyInitialThemeFromCache()).toBe("light")
    expect(document.documentElement.classList.contains("dark")).toBe(false)
  })
})
