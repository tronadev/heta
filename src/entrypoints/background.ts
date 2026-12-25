import {
  applyBlockRules,
  applyRedirectRules,
  clearRedirectBadgeTimer,
  findMatchingRedirectRule,
  flashRedirectBadge,
  FREEZE_MESSAGES,
  getCurrentState,
  getRedirectBadgeEnabled,
  handleContextMenuClick,
  handleFreezeBeforeNavigate,
  handleFreezeCommitted,
  handleFreezeMessage,
  handleFreezeStartup,
  handleFreezeTabRemoved,
  handleFreezeTabUpdated,
  hasActiveRedirectBadge,
  OPEN_INSTANCE_TABS_MESSAGE,
  openInstanceTabs,
  registerCommandListener,
  runAppStorageMigrations,
  STORAGE_KEYS,
  syncFreezeBadge,
  updateContextMenuDebugInfo,
  updateContextMenus,
  type InstanceOpenMode
} from "../core"

export default defineBackground(() => {
  const syncDnrRulesFromStorage = async () => {
    try {
      const state = await getCurrentState()
      await Promise.all([
        applyBlockRules(state.blockedDomains),
        applyRedirectRules(state.redirectRules)
      ])
    } catch (err) {
      console.error("Failed to re-sync DNR rules on install/update", err)
    }
  }

  const checkAndFlashRedirectBadge = async (tabId: number, url: string) => {
    try {
      const badgeEnabled = await getRedirectBadgeEnabled()
      if (!badgeEnabled) return

      const currentState = await getCurrentState()
      if (findMatchingRedirectRule(url, currentState.redirectRules)) {
        void flashRedirectBadge(tabId)
      }
    } catch (err) {
      console.error("Failed to check redirect badge status", err)
    }
  }

  // Run migrations first, then sync context menus, freeze state, and DNR rules
  chrome.runtime.onInstalled.addListener(() => {
    void (async () => {
      await runAppStorageMigrations()
      await Promise.allSettled([
        updateContextMenus(),
        handleFreezeStartup(),
        syncDnrRulesFromStorage()
      ])
    })()
  })

  // Ensure migrations completed, then sync context menus & freeze state on startup
  chrome.runtime.onStartup.addListener(() => {
    void (async () => {
      await runAppStorageMigrations()
      await Promise.allSettled([updateContextMenus(), handleFreezeStartup()])
    })()
  })

  // Handle global extension keyboard commands
  registerCommandListener()

  // Rebuild context menus immediately when user changes language preference
  if (typeof chrome !== "undefined" && chrome.storage?.onChanged) {
    chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName !== "local") return
      if (changes[STORAGE_KEYS.LOCALE_PREFERENCE]) {
        void updateContextMenus()
      }
    })
  }

  // Handle context menu clicks
  chrome.contextMenus.onClicked.addListener((info, tab) => {
    void handleContextMenuClick(info, tab)
  })

  // Handle messages from content scripts & popup
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === FREEZE_MESSAGES.CONTEXT_MENU_TARGET) {
      void updateContextMenuDebugInfo({
        anchorText: message.anchorText || "",
        linkUrl: message.linkUrl || "",
        selectedText: message.selectedText || "",
        pageUrl: message.pageUrl || "",
        tabId: sender?.tab?.id
      })
      return false
    }

    if (handleFreezeMessage(message, sender, sendResponse)) {
      return true
    }

    if (
      message?.type === OPEN_INSTANCE_TABS_MESSAGE &&
      typeof message.instanceId === "string" &&
      typeof message.mode === "string"
    ) {
      void (async () => {
        try {
          const result = await openInstanceTabs(
            message.instanceId,
            message.mode as InstanceOpenMode,
            typeof message.windowId === "number" ? message.windowId : undefined
          )
          sendResponse({ result })
        } catch (err) {
          console.error("Failed to open instance tabs in background", err)
          sendResponse({
            result: { success: false, message: "Failed to open tabs." }
          })
        }
      })()
      return true
    }
  })

  // Clean up freeze rules, timers, and redirect badge timers when tabs close
  chrome.tabs.onRemoved.addListener((tabId) => {
    clearRedirectBadgeTimer(tabId)
    handleFreezeTabRemoved(tabId)
  })

  // Sync freeze badge when tab focus changes
  chrome.tabs.onActivated.addListener((activeInfo) => {
    if (!hasActiveRedirectBadge(activeInfo.tabId)) {
      void syncFreezeBadge(activeInfo.tabId)
    }
  })

  // Sync badges & enforce freeze / anti-redirect guard on tab updates
  chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.status === "complete" && !hasActiveRedirectBadge(tabId)) {
      void syncFreezeBadge(tabId)
    }
    handleFreezeTabUpdated(tabId, changeInfo)
  })

  // Intercept top-level navigations early (redirect badge runs independently)
  if (typeof chrome !== "undefined" && chrome.webNavigation?.onBeforeNavigate) {
    chrome.webNavigation.onBeforeNavigate.addListener((details) => {
      if (details.frameId !== 0 || details.tabId < 0) {
        return
      }
      void checkAndFlashRedirectBadge(details.tabId, details.url)
      void handleFreezeBeforeNavigate(details)
    })
  }

  // Honor Omnibox / Bookmark / Reload / Back-Forward transitions in Anti-Redirect mode
  if (typeof chrome !== "undefined" && chrome.webNavigation?.onCommitted) {
    chrome.webNavigation.onCommitted.addListener((details) => {
      void handleFreezeCommitted(details)
    })
  }
})
