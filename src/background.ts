import {
  applyTabFreezeRule,
  getFreezeRuleId,
  getFreezeTabState,
  handleContextMenuClick,
  handleContextMenuShown,
  removeTabFreezeRule,
  saveFreezeTabState,
  syncFreezeBadge,
  updateContextMenus
} from "./core"
import { cleanupTabFreeze } from "./features/freeze-tab"

// Map to track user interactions per tab for Anti-Redirect mode
// Value: timestamp of last trusted user gesture
const tabGestures = new Map<number, number>()

// Set of tabs where the freeze rule is temporarily suspended for user navigation
const ruleSuspendedTabs = new Set<number>()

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

// Dynamically adjust context menus when opened (e.g. only show selected URL if valid URL)
const contextMenusWithOnShown = chrome.contextMenus as unknown as {
  onShown?: {
    addListener: (
      callback: (
        info: { selectionText?: string; linkUrl?: string; srcUrl?: string },
        tab?: chrome.tabs.Tab
      ) => void
    ) => void
  }
}

if (contextMenusWithOnShown?.onShown?.addListener) {
  contextMenusWithOnShown.onShown.addListener((info, tab) => {
    void handleContextMenuShown(info, tab)
  })
}

// Listen to context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  void handleContextMenuClick(info, tab)
})

// Listen to messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === "HETA_USER_GESTURE" && sender?.tab?.id) {
    tabGestures.set(sender.tab.id, message.timestamp || Date.now())
  }

  if (message?.type === "HETA_GET_TAB_FREEZE_STATE" && sender?.tab?.id) {
    const tabId = sender.tab.id
    void (async () => {
      try {
        const state = await getFreezeTabState()
        const entry = state[String(tabId)] || null
        sendResponse({ entry })
      } catch {
        sendResponse({ entry: null })
      }
    })()
    return true
  }
})

// Clean up freeze rules and state when tabs close
chrome.tabs.onRemoved.addListener((tabId) => {
  tabGestures.delete(tabId)
  ruleSuspendedTabs.delete(tabId)
  void cleanupTabFreeze(tabId)
})

// Sync badge when tab focus changes
chrome.tabs.onActivated.addListener((activeInfo) => {
  void syncFreezeBadge(activeInfo.tabId)
})

// Check and revert any unauthorized URL changes on tab update
chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === "complete") {
    void syncFreezeBadge(tabId)

    // If this tab had the rule suspended for user navigation, restore it now
    if (ruleSuspendedTabs.has(tabId)) {
      ruleSuspendedTabs.delete(tabId)
      void (async () => {
        try {
          const state = await getFreezeTabState()
          const entry = state[String(tabId)]
          if (entry && entry.mode === "anti-redirect") {
            const tab = await chrome.tabs.get(tabId).catch(() => null)
            if (tab?.url && tab.url.startsWith("http")) {
              entry.lockedUrl = tab.url
              entry.title = tab.title || tab.url
              state[String(tabId)] = entry
              await saveFreezeTabState(state)
            }
            await applyTabFreezeRule(tabId, entry.ruleId, entry.lockedUrl)
          }
        } catch (err) {
          console.error("Error restoring anti-redirect rule after navigation", err)
        }
      })()
    }
  }

  // If tab URL changed to a different URL without authorization, revert it back
  if (changeInfo.url) {
    void (async () => {
      try {
        const state = await getFreezeTabState()
        const entry = state[String(tabId)]
        if (!entry) return

        const newUrl = changeInfo.url
        if (
          !newUrl ||
          newUrl === entry.lockedUrl ||
          newUrl.startsWith("chrome-extension://") ||
          newUrl === "about:blank"
        ) {
          return
        }

        const lastGesture = tabGestures.get(tabId) || 0
        const isUserInitiated = Date.now() - lastGesture < 2500

        if (entry.mode === "freeze") {
          console.warn(`[Heta Freeze] Reverting URL change: ${newUrl} -> ${entry.lockedUrl}`)
          await chrome.tabs.update(tabId, { url: entry.lockedUrl }).catch(() => {})
        } else if (entry.mode === "anti-redirect" && !isUserInitiated) {
          console.warn(`[Heta Anti-Redirect] Reverting auto redirect: ${newUrl} -> ${entry.lockedUrl}`)
          await chrome.tabs.update(tabId, { url: entry.lockedUrl }).catch(() => {})
        }
      } catch (err) {
        console.error("Error checking tab URL update against freeze guard", err)
      }
    })()
  }
})

// WebNavigation beforeNavigate: intercept navigation requests early
if (typeof chrome !== "undefined" && chrome.webNavigation?.onBeforeNavigate) {
  chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
    if (details.frameId !== 0 || !details.tabId || details.tabId < 0) {
      return
    }

    try {
      const state = await getFreezeTabState()
      const entry = state[String(details.tabId)]

      if (!entry) return

      if (
        details.url.startsWith("chrome-extension://") ||
        details.url === "about:blank" ||
        details.url === entry.lockedUrl
      ) {
        return
      }

      const lastGesture = tabGestures.get(details.tabId) || 0
      const isUserInitiated = Date.now() - lastGesture < 2500

      if (entry.mode === "freeze") {
        console.warn(`[Heta Freeze] Blocked navigation attempt to ${details.url}`)
      } else if (entry.mode === "anti-redirect") {
        if (isUserInitiated) {
          // User gesture detected -> allow navigation and temporarily lift session rule
          ruleSuspendedTabs.add(details.tabId)
          const ruleId = getFreezeRuleId(details.tabId)
          await removeTabFreezeRule(ruleId)
          console.log(`[Heta Anti-Redirect] Allowed user navigation to ${details.url}`)
        } else {
          console.warn(`[Heta Anti-Redirect] Blocked auto navigation to ${details.url}`)
        }
      }
    } catch (err) {
      console.error("Error in webNavigation freeze guard handler", err)
    }
  })
}
