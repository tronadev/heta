import { applyTabFreezeRule, removeTabFreezeRule } from "../browser/freezeTabDnr"
import { getTabById, sendTabMessage, updateTabUrl } from "../browser/tabsApi"
import type {
  FreezeEntry,
  OpenProtectedTabMessage,
  SetFreezeStateMessage,
  UserGestureMessage
} from "../types"
import {
  isEquivalentFreezeUrl,
  isRelatedFreezeHost,
  isUserInitiatedBrowserTransition,
  normalizeFreezeTargetUrl
} from "./freezeDomain"
import {
  FREEZE_MESSAGES,
  FREEZE_SUSPEND_AUTO_RESTORE_MS,
  isValidFreezeMode
} from "./freezeModes"
import {
  openProtectedTabWithResult,
  reconcileFreezeState,
  unprotectTab
} from "./freezeOperations"
import { getFreezeEntryById, upsertFreezeEntry } from "./freezeRepository"
import {
  clearRuleSuspended,
  clearTabInitializing,
  getTabInitializing,
  hasRecentTabGesture,
  isRuleSuspended,
  markRuleSuspended,
  recordTabGesture
} from "./freezeSessionState"

const isHttpUrl = (url?: string): url is string =>
  typeof url === "string" && /^https?:\/\//i.test(url)

const restoreTimers = new Map<number, ReturnType<typeof setTimeout>>()

const clearRestoreTimer = (tabId: number): void => {
  const existing = restoreTimers.get(tabId)
  if (existing !== undefined) {
    clearTimeout(existing)
    restoreTimers.delete(tabId)
  }
}

const notifyTabEntry = async (
  tabId: number,
  entry: FreezeEntry | null
): Promise<void> => {
  const message: SetFreezeStateMessage = {
    type: FREEZE_MESSAGES.SET_STATE,
    mode: entry?.mode ?? null,
    lockedUrl: entry?.lockedUrl ?? ""
  }
  await sendTabMessage(tabId, message)
}

const restoreSuspendedRule = async (
  tabId: number,
  options: { updateLockedUrl: boolean }
): Promise<void> => {
  clearRestoreTimer(tabId)
  const suspended = await isRuleSuspended(tabId)
  if (!suspended) return

  await clearRuleSuspended(tabId)

  const entry = await getFreezeEntryById(tabId)
  if (!entry || entry.mode !== "anti-redirect") return

  const updatedEntry: FreezeEntry = { ...entry }
  if (options.updateLockedUrl) {
    const tab = await getTabById(tabId)
    const canonicalUrl = normalizeFreezeTargetUrl(tab?.url)
    if (canonicalUrl) {
      updatedEntry.lockedUrl = canonicalUrl
      updatedEntry.title = tab?.title?.trim() || canonicalUrl
      await upsertFreezeEntry(updatedEntry)
    }
  }

  await applyTabFreezeRule({
    tabId,
    ruleId: updatedEntry.ruleId,
    allowRuleId: updatedEntry.allowRuleId,
    lockedUrl: updatedEntry.lockedUrl,
    mode: updatedEntry.mode
  })
  await notifyTabEntry(tabId, updatedEntry)
}

const suspendAntiRedirectRule = async (
  tabId: number,
  entry: FreezeEntry
): Promise<void> => {
  await markRuleSuspended(tabId)
  await removeTabFreezeRule(entry.ruleId, entry.allowRuleId)

  clearRestoreTimer(tabId)
  const timer = setTimeout(() => {
    void restoreSuspendedRule(tabId, { updateLockedUrl: false })
  }, FREEZE_SUSPEND_AUTO_RESTORE_MS)
  restoreTimers.set(tabId, timer)
}

const finalizeInitializingTab = async (tabId: number): Promise<void> => {
  const initializing = await getTabInitializing(tabId)
  if (!initializing) return

  const tab = await getTabById(tabId)
  // Ignore about:blank completion during two-phase launch so initializing stays active
  // until the actual target HTTP(S) document finishes loading.
  if (!tab?.url || !isHttpUrl(tab.url)) {
    return
  }

  await clearTabInitializing(tabId)

  const entry = await getFreezeEntryById(tabId)
  if (!entry) return

  const canonicalUrl = normalizeFreezeTargetUrl(tab.url)
  const isRelatedHost =
    Boolean(canonicalUrl) &&
    isRelatedFreezeHost(canonicalUrl, initializing.targetUrl)

  const updatedEntry: FreezeEntry = { ...entry }
  if (canonicalUrl && isRelatedHost) {
    updatedEntry.lockedUrl = canonicalUrl
    updatedEntry.title = tab.title?.trim() || canonicalUrl
    await upsertFreezeEntry(updatedEntry)
  }

  await applyTabFreezeRule({
    tabId,
    ruleId: updatedEntry.ruleId,
    allowRuleId: updatedEntry.allowRuleId,
    lockedUrl: updatedEntry.lockedUrl,
    mode: updatedEntry.mode,
    allowSameDomain: false
  })
  await notifyTabEntry(tabId, updatedEntry)

  if (canonicalUrl && !isRelatedHost) {
    await updateTabUrl(tabId, updatedEntry.lockedUrl)
  }
}

export const handleFreezeStartup = async (): Promise<void> => {
  await reconcileFreezeState()
}

export const handleFreezeTabRemoved = (tabId: number): void => {
  clearRestoreTimer(tabId)
  void unprotectTab(tabId)
}

/**
 * Handle freeze-related runtime messages.
 * Returns true when sending an asynchronous response.
 */
export const handleFreezeMessage = (
  message: unknown,
  sender: chrome.runtime.MessageSender,
  sendResponse: (response?: unknown) => void
): boolean => {
  if (!message || typeof message !== "object") {
    return false
  }

  const msg = message as Partial<Omit<UserGestureMessage, "type">> &
    Partial<Omit<OpenProtectedTabMessage, "type">> & {
      type?: string
    }

  // Popup-initiated launch has no sender.tab; execute in background so focusing
  // the new tab cannot tear down the popup mid-operation.
  if (msg.type === FREEZE_MESSAGES.OPEN_PROTECTED_TAB) {
    if (typeof msg.url !== "string" || !isValidFreezeMode(msg.mode)) {
      return false
    }

    const active = typeof msg.active === "boolean" ? msg.active : true
    const windowId =
      typeof msg.windowId === "number" ? msg.windowId : undefined

    void (async () => {
      try {
        const result = await openProtectedTabWithResult(msg.url!, msg.mode!, {
          active,
          windowId
        })
        sendResponse({ result })
      } catch (err) {
        console.error("Failed to open protected tab in background", err)
        sendResponse({
          result: {
            success: false,
            message: "Failed to launch protected tab."
          }
        })
      }
    })()

    return true
  }

  const tabId = sender?.tab?.id
  if (typeof tabId !== "number") {
    return false
  }

  if (msg.type === FREEZE_MESSAGES.USER_GESTURE) {
    const timestamp =
      typeof msg.timestamp === "number" ? msg.timestamp : Date.now()
    const isNavigationTrigger = msg.isNavigationTrigger === true

    void (async () => {
      try {
        await recordTabGesture(tabId, timestamp)

        if (isNavigationTrigger) {
          const entry = await getFreezeEntryById(tabId)
          if (entry && entry.mode === "anti-redirect") {
            await suspendAntiRedirectRule(tabId, entry)
          }
        }
      } catch (err) {
        console.error("Failed to handle freeze user gesture", err)
      }
    })()

    return false
  }

  if (msg.type === FREEZE_MESSAGES.GET_TAB_STATE) {
    void (async () => {
      try {
        const entry = await getFreezeEntryById(tabId)
        sendResponse({ entry })
      } catch {
        sendResponse({ entry: null })
      }
    })()
    return true
  }

  return false
}

export const handleFreezeTabUpdated = (
  tabId: number,
  changeInfo: { status?: string; url?: string }
): void => {
  if (changeInfo.status === "complete") {
    void (async () => {
      try {
        const initializing = await getTabInitializing(tabId)
        if (initializing) {
          await finalizeInitializingTab(tabId)
          return
        }

        const suspended = await isRuleSuspended(tabId)
        if (suspended) {
          await restoreSuspendedRule(tabId, { updateLockedUrl: true })
        }
      } catch (err) {
        console.error("Error finalizing freeze state on tab complete", err)
      }
    })()
  }

  if (changeInfo.url) {
    const newUrl = changeInfo.url
    void (async () => {
      try {
        const entry = await getFreezeEntryById(tabId)
        if (!entry) return

        if (!isHttpUrl(newUrl) || isEquivalentFreezeUrl(newUrl, entry.lockedUrl)) {
          return
        }

        const initializing = await getTabInitializing(tabId)
        if (initializing && isRelatedFreezeHost(newUrl, initializing.targetUrl)) {
          return
        }

        if (entry.mode === "freeze") {
          await updateTabUrl(tabId, entry.lockedUrl)
          return
        }

        const [recentGesture, suspended] = await Promise.all([
          hasRecentTabGesture(tabId),
          isRuleSuspended(tabId)
        ])

        if (!recentGesture && !suspended) {
          await updateTabUrl(tabId, entry.lockedUrl)
        }
      } catch (err) {
        console.error("Error checking tab URL update against freeze guard", err)
      }
    })()
  }
}

export const handleFreezeBeforeNavigate = async (
  details: { frameId: number; tabId: number; url: string }
): Promise<void> => {
  if (details.frameId !== 0 || details.tabId < 0) {
    return
  }

  try {
    const entry = await getFreezeEntryById(details.tabId)
    if (!entry) return

    if (
      !isHttpUrl(details.url) ||
      isEquivalentFreezeUrl(details.url, entry.lockedUrl)
    ) {
      return
    }

    if (entry.mode === "anti-redirect") {
      const recentGesture = await hasRecentTabGesture(details.tabId)
      if (recentGesture) {
        await suspendAntiRedirectRule(details.tabId, entry)
      }
    }
  } catch (err) {
    console.error("Error in freeze onBeforeNavigate handler", err)
  }
}

export const handleFreezeCommitted = async (
  details: {
    frameId: number
    tabId: number
    url: string
    transitionType?: string
    transitionQualifiers?: string[]
  }
): Promise<void> => {
  if (details.frameId !== 0 || details.tabId < 0) {
    return
  }

  try {
    const entry = await getFreezeEntryById(details.tabId)
    if (!entry || entry.mode !== "anti-redirect") {
      return
    }

    if (
      !isUserInitiatedBrowserTransition(
        details.transitionType,
        details.transitionQualifiers
      )
    ) {
      return
    }

    await suspendAntiRedirectRule(details.tabId, entry)

    const canonicalUrl = normalizeFreezeTargetUrl(details.url)
    if (canonicalUrl && !isEquivalentFreezeUrl(canonicalUrl, entry.lockedUrl)) {
      const updatedEntry: FreezeEntry = {
        ...entry,
        lockedUrl: canonicalUrl,
        title: entry.title?.trim() || canonicalUrl
      }
      await upsertFreezeEntry(updatedEntry)
    }
  } catch (err) {
    console.error("Error in freeze onCommitted handler", err)
  }
}

export const resetFreezeControllerTimersForTests = (): void => {
  for (const timer of restoreTimers.values()) {
    clearTimeout(timer)
  }
  restoreTimers.clear()
}
