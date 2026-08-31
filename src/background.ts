import {
  getFreezeTabState,
  handleContextMenuClick,
  saveFreezeTabState,
  syncFreezeBadge,
  updateContextMenus
} from "./core"
import { cleanupTabFreeze } from "./features/freeze-tab"

// Map to track user interactions per tab for Anti-Redirect mode
const tabGestures = new Map<number, number>()

// Setup context menus & sync badges on extension install or update
chrome.runtime.onInstalled.addListener(() => {
  void updateContextMenus()
  void syncFreezeBadge()
})

// Setup context menus & sync badges on startup
chrome.runtime.onStartup.addListener(() => {
  void updateContextMenus()
  void syncFreezeBadge()
})

// Listen to context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  void handleContextMenuClick(info, tab)
})

// Listen to messages (e.g., user gestures from content script)
chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type === "HETA_USER_GESTURE" && sender?.tab?.id) {
    tabGestures.set(sender.tab.id, message.timestamp || Date.now())
  }
})

// Clean up freeze rules and state when tabs close
chrome.tabs.onRemoved.addListener((tabId) => {
  tabGestures.delete(tabId)
  void cleanupTabFreeze(tabId)
})

// Sync badge when tab focus changes
chrome.tabs.onActivated.addListener((activeInfo) => {
  void syncFreezeBadge(activeInfo.tabId)
})

// Sync badge when tab finishes loading
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === "complete") {
    void syncFreezeBadge(tabId)
  }
})

// Anti-Redirect navigation interceptor via webNavigation
if (typeof chrome !== "undefined" && chrome.webNavigation?.onBeforeNavigate) {
  chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
    if (details.frameId !== 0 || !details.tabId || details.tabId < 0) {
      return
    }

    try {
      const state = await getFreezeTabState()
      const entry = state[String(details.tabId)]
      if (!entry) {
        return
      }

      if (entry.mode === "anti-redirect") {
        const lastGesture = tabGestures.get(details.tabId) || 0
        const isUserInitiated = Date.now() - lastGesture < 2500

        if (isUserInitiated) {
          // User clicked or submitted navigation -> update target locked URL
          entry.lockedUrl = details.url
          state[String(details.tabId)] = entry
          await saveFreezeTabState(state)
        } else {
          // Automatic redirect without user gesture -> revert to locked URL
          if (
            details.url !== entry.lockedUrl &&
            !details.url.startsWith("chrome-extension://") &&
            details.url !== "about:blank"
          ) {
            console.warn(
              `[Anti-Redirect] Reverting auto-redirect from ${entry.lockedUrl} to ${details.url}`
            )
            await chrome.tabs.update(details.tabId, { url: entry.lockedUrl })
          }
        }
      }
    } catch (err) {
      console.error("Error in webNavigation freeze guard handler", err)
    }
  })
}
