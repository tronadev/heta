export interface BrowserI18nPort {
  getUILanguage?: () => string
  getMessage?: (
    messageName: string,
    substitutions?: string | string[]
  ) => string
}

const getBrowserI18nApi = (): BrowserI18nPort | undefined => {
  if (typeof chrome !== "undefined" && chrome.i18n) {
    return chrome.i18n as BrowserI18nPort
  }
  return (globalThis as { browser?: { i18n?: BrowserI18nPort } }).browser?.i18n
}

/**
 * Returns the browser's UI language (e.g. "en-US", "vi", "zh-CN")
 * falling back to navigator.language and finally "en".
 */
export const getBrowserUILanguage = (): string => {
  try {
    const api = getBrowserI18nApi()
    const uiLang = api?.getUILanguage?.()
    if (uiLang && uiLang.trim()) {
      return uiLang.trim()
    }
  } catch {
    // Ignore restricted context errors
  }

  if (typeof navigator !== "undefined" && navigator.language) {
    return navigator.language.trim()
  }

  return "en"
}

/**
 * Wraps chrome.i18n.getMessage / browser.i18n.getMessage safely.
 * Returns empty string if unavailable or key is missing.
 */
export const getNativeMessage = (
  messageName: string,
  substitutions?: string | string[]
): string => {
  try {
    const api = getBrowserI18nApi()
    if (typeof api?.getMessage === "function") {
      return api.getMessage(messageName, substitutions) ?? ""
    }
  } catch {
    // Ignore invalid key or restricted context errors
  }
  return ""
}
