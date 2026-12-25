import { syncFreezeBadge } from "./freezeTabBadge"

const REDIRECT_BADGE_TEXT = "↪"
const REDIRECT_BADGE_COLOR = "#0d9488" // Teal 600
const REDIRECT_BADGE_DURATION_MS = 2500

const activeFlashTimers = new Map<number, ReturnType<typeof setTimeout>>()

const hasActionApi = () =>
  typeof chrome !== "undefined" &&
  typeof chrome.action !== "undefined" &&
  typeof chrome.action.setBadgeText === "function"

export const hasActiveRedirectBadge = (tabId: number): boolean =>
  activeFlashTimers.has(tabId)

export const clearRedirectBadgeTimer = (tabId: number): void => {
  const existing = activeFlashTimers.get(tabId)
  if (existing !== undefined) {
    clearTimeout(existing)
    activeFlashTimers.delete(tabId)
  }
}

/**
 * Briefly flashes a teal redirect indicator badge on the extension icon for a
 * tab, then restores any Freeze / Anti-Redirect badge state.
 */
export const flashRedirectBadge = async (
  tabId: number,
  durationMs = REDIRECT_BADGE_DURATION_MS
): Promise<void> => {
  if (!hasActionApi()) {
    return
  }

  clearRedirectBadgeTimer(tabId)

  try {
    await chrome.action.setBadgeText({ tabId, text: REDIRECT_BADGE_TEXT })
    await chrome.action.setBadgeBackgroundColor({
      tabId,
      color: REDIRECT_BADGE_COLOR
    })

    const timer = setTimeout(() => {
      activeFlashTimers.delete(tabId)
      void syncFreezeBadge(tabId)
    }, durationMs)
    activeFlashTimers.set(tabId, timer)
  } catch {
    activeFlashTimers.delete(tabId)
  }
}
