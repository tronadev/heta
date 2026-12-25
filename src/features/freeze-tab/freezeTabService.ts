import {
  getFreezeEntry,
  listFreezeEntries,
  reconcileFreezeState,
  requestOpenProtectedTab,
  toggleTabProtection,
  unprotectAllTabs,
  unprotectTab,
  updateProtectedTabUrlWithResult,
  type FreezeEntry,
  type FreezeMode,
  type FreezeOperationResult,
  type OpenProtectedTabOptions,
  type UpdateProtectedTabUrlOptions
} from "../../core"

/**
 * Get all currently active freeze entries sorted newest-first.
 */
export const getFreezeEntries = async (): Promise<FreezeEntry[]> =>
  listFreezeEntries()

/**
 * Get freeze entry for a specific tab ID.
 */
export const getTabFreezeEntry = async (
  tabId: number
): Promise<FreezeEntry | null> => getFreezeEntry(tabId)

/**
 * Reconcile persisted freeze state against live tabs and DNR session rules.
 */
export const reconcileFreezeTabs = async (): Promise<{
  prunedCount: number
  restoredCount: number
}> => reconcileFreezeState()

/**
 * Toggle Freeze or Anti-Redirect mode for a given tab.
 */
export const toggleTabFreeze = async (
  tabId: number,
  url: string,
  title: string,
  targetMode: FreezeMode
): Promise<
  FreezeOperationResult<{ active: boolean; entry: FreezeEntry | null }>
> => toggleTabProtection(tabId, url, title, targetMode)

/**
 * Disable Freeze / Anti-Redirect mode for a given tab.
 */
export const disableTabFreeze = async (tabId: number): Promise<boolean> =>
  unprotectTab(tabId)

/**
 * Disable protection on all protected tabs.
 */
export const disableAllTabFreezes = async (): Promise<
  FreezeOperationResult<{ count: number }>
> => unprotectAllTabs()

/**
 * Open a new browser tab with Freeze or Anti-Redirect mode immediately applied.
 */
export const openNewProtectedTab = async (
  rawUrl: string,
  mode: FreezeMode,
  options?: OpenProtectedTabOptions
): Promise<FreezeOperationResult<FreezeEntry>> =>
  requestOpenProtectedTab(rawUrl, mode, options)

/**
 * Update the locked URL for an existing protected tab.
 */
export const updateProtectedTabUrl = async (
  tabId: number,
  rawUrl: string,
  options?: UpdateProtectedTabUrlOptions
): Promise<FreezeOperationResult<FreezeEntry>> =>
  updateProtectedTabUrlWithResult(tabId, rawUrl, options)
