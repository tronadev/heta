import {
  applyBlockRules,
  applyTabFreezeRule,
  clearRedirectBadgeTimer,
  findMatchingRedirectRule,
  flashRedirectBadge,
  getCurrentState,
  getFreezeRuleId,
  getFreezeTabState,
  getRedirectBadgeEnabled,
  handleContextMenuClick,
  hasActiveRedirectBadge,
  OPEN_INSTANCE_TABS_MESSAGE,
  openInstanceTabs,
  removeTabFreezeRule,
  saveFreezeTabState,
  syncFreezeBadge,
  unprotectTab,
  updateContextMenuDebugInfo,
  updateContextMenus,
  type InstanceOpenMode
} from "../core"

export default defineBackground(() => {
  // Map to track user interactions per tab for Anti-Redirect mode
  // Value: timestamp of last trusted user gesture
  const tabGestures = new Map<number, number>()

  // Set of tabs where the freeze rule is temporarily suspended for user navigation
  const ruleSuspendedTabs = new Set<number>()

  const isHttpUrl = (url?: string): boolean =>
    Boolean(url && (url.startsWith("http://") || url.startsWith("https://")))

  const syncBlockRulesFromStorage = async () => {
    try {
      const state = await getCurrentState()
      if (state.blockedDomains.length > 0) {
        await applyBlockRules(state.blockedDomains)
      }
    } catch (err) {
      console.error("Failed to re-sync block rules on install/update", err)
    }
  }

  // Setup context menus, sync badges, and re-sync DNR block rules on install or update
  // (Ensures upgrades from Plasmo migrate /tabs/blocked.html DNR rules to /blocked.html)
  chrome.runtime.onInstalled.addListener(() => {
    void updateContextMenus()
    void syncFreezeBadge()
    void syncBlockRulesFromStorage()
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

  // Listen to messages from content scripts
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === "HETA_USER_GESTURE" && sender?.tab?.id) {
      tabGestures.set(sender.tab.id, message.timestamp || Date.now())
    }

    if (message?.type === "HETA_CONTEXT_MENU_TARGET") {
      void updateContextMenuDebugInfo({
        anchorText: message.anchorText || "",
        linkUrl: message.linkUrl || "",
        selectedText: message.selectedText || "",
        pageUrl: message.pageUrl || "",
        tabId: sender?.tab?.id
      })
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

  // Clean up freeze rules and state when tabs close
  chrome.tabs.onRemoved.addListener((tabId) => {
    tabGestures.delete(tabId)
    ruleSuspendedTabs.delete(tabId)
    clearRedirectBadgeTimer(tabId)
    void unprotectTab(tabId)
  })

  // Sync badge when tab focus changes
  chrome.tabs.onActivated.addListener((activeInfo) => {
    if (!hasActiveRedirectBadge(activeInfo.tabId)) {
      void syncFreezeBadge(activeInfo.tabId)
    }
  })

  // Check and revert any unauthorized URL changes on tab update
  chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.status === "complete") {
      if (!hasActiveRedirectBadge(tabId)) {
        void syncFreezeBadge(tabId)
      }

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
              await applyTabFreezeRule({
                tabId,
                ruleId: entry.ruleId,
                allowRuleId: entry.allowRuleId,
                lockedUrl: entry.lockedUrl,
                mode: entry.mode
              })
            }
          } catch (err) {
            console.error(
              "Error restoring anti-redirect rule after navigation",
              err
            )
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
          if (!isHttpUrl(newUrl) || newUrl === entry.lockedUrl) {
            return
          }

          const lastGesture = tabGestures.get(tabId) || 0
          const isUserInitiated = Date.now() - lastGesture < 2500

          if (entry.mode === "freeze") {
            console.warn(
              `[Heta Freeze] Reverting URL change: ${newUrl} -> ${entry.lockedUrl}`
            )
            await chrome.tabs
              .update(tabId, { url: entry.lockedUrl })
              .catch(() => {})
          } else if (entry.mode === "anti-redirect" && !isUserInitiated) {
            console.warn(
              `[Heta Anti-Redirect] Reverting auto redirect: ${newUrl} -> ${entry.lockedUrl}`
            )
            await chrome.tabs
              .update(tabId, { url: entry.lockedUrl })
              .catch(() => {})
          }
        } catch (err) {
          console.error(
            "Error checking tab URL update against freeze guard",
            err
          )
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
        const badgeEnabled = await getRedirectBadgeEnabled()
        if (badgeEnabled) {
          const currentState = await getCurrentState()
          if (
            findMatchingRedirectRule(details.url, currentState.redirectRules)
          ) {
            void flashRedirectBadge(details.tabId)
          }
        }

        const state = await getFreezeTabState()
        const entry = state[String(details.tabId)]

        if (!entry) return

        if (!isHttpUrl(details.url) || details.url === entry.lockedUrl) {
          return
        }

        const lastGesture = tabGestures.get(details.tabId) || 0
        const isUserInitiated = Date.now() - lastGesture < 2500

        if (entry.mode === "freeze") {
          console.warn(
            `[Heta Freeze] Blocked navigation attempt to ${details.url}`
          )
        } else if (entry.mode === "anti-redirect") {
          if (isUserInitiated) {
            // User gesture detected -> allow navigation and temporarily lift session rule
            ruleSuspendedTabs.add(details.tabId)
            const ruleId = getFreezeRuleId(details.tabId)
            await removeTabFreezeRule(ruleId)
            console.log(
              `[Heta Anti-Redirect] Allowed user navigation to ${details.url}`
            )
          } else {
            console.warn(
              `[Heta Anti-Redirect] Blocked auto navigation to ${details.url}`
            )
          }
        }
      } catch (err) {
        console.error("Error in webNavigation freeze guard handler", err)
      }
    })
  }
})
