import { clearTabFreezeBadge, setTabFreezeBadge, syncFreezeBadge } from "../browser/freezeTabBadge"
import {
  applyTabFreezeRule,
  getFreezeSessionRuleIds,
  removeAllFreezeRules,
  removeFreezeRuleIds,
  removeTabFreezeRule
} from "../browser/freezeTabDnr"
import { openTab, queryAllTabs, sendTabMessage } from "../browser/tabsApi"
import type {
  FreezeEntry,
  FreezeMode,
  FreezeOperationResult,
  FreezeTabState,
  SetFreezeStateMessage
} from "../types"
import { toIsoNow } from "../utils/date"
import {
  allocateFreezeRuleIds,
  normalizeFreezeTargetUrl,
  sortFreezeEntries
} from "./freezeDomain"
import { FREEZE_MESSAGES } from "./freezeModes"
import {
  deleteFreezeEntries,
  getFreezeEntryById,
  loadFreezeState,
  upsertFreezeEntry
} from "./freezeRepository"
import {
  clearTabSessionState,
  getTabInitializing,
  isRuleSuspended,
  markTabInitializing
} from "./freezeSessionState"

export interface OpenProtectedTabOptions {
  active?: boolean
}

const notifyTabFreezeState = async (
  tabId: number,
  mode: FreezeMode | null,
  lockedUrl = ""
): Promise<void> => {
  const message: SetFreezeStateMessage = {
    type: FREEZE_MESSAGES.SET_STATE,
    mode,
    lockedUrl
  }
  await sendTabMessage(tabId, message)
}

/**
 * List all active freeze entries sorted newest-first.
 */
export const listFreezeEntries = async (): Promise<FreezeEntry[]> => {
  const state = await loadFreezeState()
  return sortFreezeEntries(Object.values(state))
}

/**
 * Get the persisted freeze entry for a specific tab ID.
 */
export const getFreezeEntry = async (
  tabId: number
): Promise<FreezeEntry | null> => getFreezeEntryById(tabId)

/**
 * Apply Freeze or Anti-Redirect protection to an existing tab.
 * Fails cleanly (without saving stale state or setting a misleading badge)
 * if URL validation or DNR session rule application fails.
 */
export const protectCurrentTabWithResult = async (
  tabId: number,
  rawUrl: string,
  title: string,
  mode: FreezeMode
): Promise<FreezeOperationResult<FreezeEntry>> => {
  const targetUrl = normalizeFreezeTargetUrl(rawUrl)
  if (!targetUrl) {
    return {
      success: false,
      message: "Please enter a valid http/https URL."
    }
  }

  const currentState = await loadFreezeState()
  const { ruleId, allowRuleId } = allocateFreezeRuleIds(tabId, currentState)

  const ruleApplied = await applyTabFreezeRule({
    tabId,
    ruleId,
    allowRuleId,
    lockedUrl: targetUrl,
    mode
  })

  if (!ruleApplied) {
    return {
      success: false,
      message:
        "Could not apply browser protection rule. Check site access permissions."
    }
  }

  const entry: FreezeEntry = {
    tabId,
    lockedUrl: targetUrl,
    title: title?.trim() || targetUrl,
    mode,
    ruleId,
    allowRuleId,
    createdAt: toIsoNow()
  }

  const saved = await upsertFreezeEntry(entry)
  if (!saved) {
    await removeTabFreezeRule(ruleId, allowRuleId)
    return {
      success: false,
      message: "Failed to save tab protection state."
    }
  }

  await setTabFreezeBadge(tabId, mode)
  await notifyTabFreezeState(tabId, mode, targetUrl)

  return {
    success: true,
    data: entry
  }
}

/**
 * Backward-compatible wrapper returning FreezeEntry | null.
 */
export const protectCurrentTab = async (
  tabId: number,
  rawUrl: string,
  title: string,
  mode: FreezeMode
): Promise<FreezeEntry | null> => {
  const res = await protectCurrentTabWithResult(tabId, rawUrl, title, mode)
  return res.success && res.data ? res.data : null
}

/**
 * Open a new browser tab with Freeze or Anti-Redirect mode immediately applied.
 * Marks the tab as initializing with allowSameDomain=true during initial canonical load
 * (e.g. google.com -> www.google.com/) so Freeze Mode never hits an infinite redirect loop.
 * Upgraded to strict exact-URL matching on the first tabs.onUpdated(status: "complete").
 */
export const openProtectedTabWithResult = async (
  rawUrl: string,
  mode: FreezeMode,
  options: OpenProtectedTabOptions = {}
): Promise<FreezeOperationResult<FreezeEntry>> => {
  const targetUrl = normalizeFreezeTargetUrl(rawUrl)
  if (!targetUrl) {
    return {
      success: false,
      message: "Please enter a valid http/https URL."
    }
  }

  const tab = await openTab(targetUrl, { active: options.active ?? true })
  if (!tab?.id) {
    return {
      success: false,
      message: "Could not open a new browser tab."
    }
  }

  const tabId = tab.id
  const currentState = await loadFreezeState()
  const { ruleId, allowRuleId } = allocateFreezeRuleIds(tabId, currentState)

  await markTabInitializing(tabId, targetUrl)

  const ruleApplied = await applyTabFreezeRule({
    tabId,
    ruleId,
    allowRuleId,
    lockedUrl: targetUrl,
    mode,
    allowSameDomain: true
  })

  if (!ruleApplied) {
    await clearTabSessionState(tabId)
    return {
      success: false,
      message:
        "Tab opened, but protection rule could not be applied. Check site permissions."
    }
  }

  const entry: FreezeEntry = {
    tabId,
    lockedUrl: targetUrl,
    title: tab.title?.trim() || targetUrl,
    mode,
    ruleId,
    allowRuleId,
    createdAt: toIsoNow()
  }

  const saved = await upsertFreezeEntry(entry)
  if (!saved) {
    await removeTabFreezeRule(ruleId, allowRuleId)
    await clearTabSessionState(tabId)
    return {
      success: false,
      message: "Failed to persist protection state for new tab."
    }
  }

  await setTabFreezeBadge(tabId, mode)
  await notifyTabFreezeState(tabId, mode, targetUrl)

  return {
    success: true,
    data: entry
  }
}

/**
 * Backward-compatible wrapper returning FreezeEntry | null.
 */
export const openProtectedTab = async (
  rawUrl: string,
  mode: FreezeMode,
  options: OpenProtectedTabOptions = {}
): Promise<FreezeEntry | null> => {
  const res = await openProtectedTabWithResult(rawUrl, mode, options)
  return res.success && res.data ? res.data : null
}

/**
 * Remove Freeze / Anti-Redirect protection from a specific tab ID.
 * Uses serialized storage deletion so parallel tabs.onRemoved calls never lose updates.
 */
export const unprotectTab = async (tabId: number): Promise<boolean> => {
  try {
    const { removed, success } = await deleteFreezeEntries([tabId])
    const entry = removed[0]

    if (entry) {
      await removeTabFreezeRule(entry.ruleId, entry.allowRuleId)
    }

    await clearTabSessionState(tabId)
    await clearTabFreezeBadge(tabId)
    await notifyTabFreezeState(tabId, null, "")

    return success
  } catch (error) {
    console.error(`Failed to unprotect tab ${tabId}`, error)
    return false
  }
}

/**
 * Remove protection from all currently protected tabs and wipe the freeze DNR partition.
 */
export const unprotectAllTabs = async (): Promise<
  FreezeOperationResult<{ count: number }>
> => {
  try {
    const state = await loadFreezeState()
    const entries = Object.values(state)
    const tabIds = entries.map((entry) => entry.tabId)

    const { success } = await deleteFreezeEntries(tabIds)
    await removeAllFreezeRules()

    await Promise.all(
      tabIds.map(async (tabId) => {
        await clearTabSessionState(tabId)
        await clearTabFreezeBadge(tabId)
        await notifyTabFreezeState(tabId, null, "")
      })
    )

    return {
      success,
      data: { count: tabIds.length },
      message:
        tabIds.length > 0
          ? `Unlocked ${tabIds.length} tab(s).`
          : "No protected tabs to unlock."
    }
  } catch (error) {
    console.error("Failed to unlock all protected tabs", error)
    return {
      success: false,
      message: "Failed to unlock all protected tabs."
    }
  }
}

/**
 * Toggle Freeze or Anti-Redirect protection on a tab.
 * - Same mode active -> unlocks tab.
 * - Different mode or inactive -> applies target mode.
 */
export const toggleTabProtection = async (
  tabId: number,
  rawUrl: string,
  title: string,
  targetMode: FreezeMode
): Promise<
  FreezeOperationResult<{ active: boolean; entry: FreezeEntry | null }>
> => {
  const current = await getFreezeEntryById(tabId)

  if (current && current.mode === targetMode) {
    const unlocked = await unprotectTab(tabId)
    return {
      success: unlocked,
      data: { active: false, entry: null },
      ...(unlocked ? {} : { message: "Failed to unlock tab." })
    }
  }

  const res = await protectCurrentTabWithResult(tabId, rawUrl, title, targetMode)
  if (!res.success || !res.data) {
    return {
      success: false,
      message: res.message || "Failed to update tab protection."
    }
  }

  return {
    success: true,
    data: { active: true, entry: res.data }
  }
}

/**
 * Reconcile persisted FREEZE_TAB_STATE against live browser tabs and DNR session rules.
 * - Prunes stale entries for closed or non-http(s) tabs.
 * - Removes orphaned session rules in the 30000-39999 partition.
 * - Re-applies missing session DNR rules for surviving tabs (e.g. after extension reload).
 */
export const reconcileFreezeState = async (): Promise<{
  prunedCount: number
  restoredCount: number
}> => {
  try {
    const state = await loadFreezeState()
    const entries = Object.values(state)
    const activeRuleIds = new Set(await getFreezeSessionRuleIds())

    if (entries.length === 0) {
      if (activeRuleIds.size > 0) {
        await removeFreezeRuleIds([...activeRuleIds])
      }
      return { prunedCount: 0, restoredCount: 0 }
    }

    const tabs = await queryAllTabs()
    const liveHttpTabIds = new Set<number>()
    for (const tab of tabs) {
      if (
        typeof tab.id === "number" &&
        tab.url &&
        /^https?:\/\//i.test(tab.url)
      ) {
        liveHttpTabIds.add(tab.id)
      }
    }

    const staleTabIds: number[] = []
    const survivingEntries: FreezeEntry[] = []

    for (const entry of entries) {
      if (!liveHttpTabIds.has(entry.tabId)) {
        staleTabIds.push(entry.tabId)
      } else {
        survivingEntries.push(entry)
      }
    }

    if (staleTabIds.length > 0) {
      const { removed } = await deleteFreezeEntries(staleTabIds)
      await Promise.all(
        removed.map(async (entry) => {
          await clearTabSessionState(entry.tabId)
          await clearTabFreezeBadge(entry.tabId)
        })
      )
    }

    const validRuleIds = new Set<number>()
    let restoredCount = 0

    for (const entry of survivingEntries) {
      const [initializing, suspended] = await Promise.all([
        getTabInitializing(entry.tabId),
        isRuleSuspended(entry.tabId)
      ])

      const expectedAllowId =
        entry.mode === "freeze" && !initializing ? entry.allowRuleId : undefined
      validRuleIds.add(entry.ruleId)
      if (expectedAllowId !== undefined) {
        validRuleIds.add(expectedAllowId)
      }

      // Leave temporarily suspended Anti-Redirect rules and initializing tabs alone
      // so reconciliation never aborts a legitimate click or causes a canonical load loop.
      if (initializing || suspended) {
        continue
      }

      const missingPrimary = !activeRuleIds.has(entry.ruleId)
      const missingAllow =
        expectedAllowId !== undefined && !activeRuleIds.has(expectedAllowId)

      if (missingPrimary || missingAllow) {
        const applied = await applyTabFreezeRule({
          tabId: entry.tabId,
          ruleId: entry.ruleId,
          allowRuleId: entry.allowRuleId,
          lockedUrl: entry.lockedUrl,
          mode: entry.mode
        })
        if (applied) {
          restoredCount += 1
        }
      }
    }

    const orphanRuleIds = [...activeRuleIds].filter(
      (id) => !validRuleIds.has(id)
    )
    if (orphanRuleIds.length > 0) {
      await removeFreezeRuleIds(orphanRuleIds)
    }

    await syncFreezeBadge()

    return {
      prunedCount: staleTabIds.length,
      restoredCount
    }
  } catch (error) {
    console.error("Failed to reconcile freeze state", error)
    return { prunedCount: 0, restoredCount: 0 }
  }
}

export type { FreezeTabState }
