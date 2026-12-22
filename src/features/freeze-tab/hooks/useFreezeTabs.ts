import { useCallback, useEffect, useRef, useState } from "react"

import {
  clearPendingProtectedUrl,
  focusTab,
  getActiveTab,
  getPendingProtectedUrl,
  hasAllSitesHostPermission,
  normalizeFreezeState,
  requestAllSitesHostPermission,
  sortFreezeEntries,
  STORAGE_KEYS,
  subscribeStorageKey,
  type FreezeEntry,
  type FreezeMode,
  type FreezeOperationResult,
  type FreezeTabState
} from "../../../core"
import {
  disableAllTabFreezes,
  disableTabFreeze,
  getFreezeEntries,
  getTabFreezeEntry,
  reconcileFreezeTabs,
  toggleTabFreeze,
  updateProtectedTabUrl
} from "../freezeTabService"

export interface ActiveTabInfo {
  id: number
  url: string
  title: string
}

export const useFreezeTabs = () => {
  const [activeTabInfo, setActiveTabInfo] = useState<ActiveTabInfo | null>(null)
  const [activeTabEntry, setActiveTabEntry] = useState<FreezeEntry | null>(null)
  const [allEntries, setAllEntries] = useState<FreezeEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [hasHostAccess, setHasHostAccess] = useState(true)
  const [pendingUrl, setPendingUrl] = useState("")
  const activeTabIdRef = useRef<number | null>(null)

  const syncData = useCallback(async () => {
    try {
      const [tab, entries, hostAccess, queuedUrl] = await Promise.all([
        getActiveTab(),
        getFreezeEntries(),
        hasAllSitesHostPermission(),
        getPendingProtectedUrl()
      ])

      setAllEntries(entries)
      setHasHostAccess(hostAccess)

      if (tab?.id !== undefined && tab.url && /^https?:\/\//i.test(tab.url)) {
        activeTabIdRef.current = tab.id
        setActiveTabInfo({
          id: tab.id,
          url: tab.url,
          title: tab.title || tab.url
        })
        const entry = await getTabFreezeEntry(tab.id)
        setActiveTabEntry(entry)
      } else {
        activeTabIdRef.current = null
        setActiveTabInfo(null)
        setActiveTabEntry(null)
      }

      if (queuedUrl) {
        setPendingUrl(queuedUrl)
        await clearPendingProtectedUrl()
      }
    } catch (error) {
      console.error("Failed to load freeze tab data", error)
    } finally {
      setLoading(false)
    }
  }, [])

  const refresh = useCallback(async () => {
    await reconcileFreezeTabs()
    await syncData()
  }, [syncData])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    const unsubscribe = subscribeStorageKey<FreezeTabState>(
      STORAGE_KEYS.FREEZE_TAB_STATE,
      (newValue) => {
        const normalized = normalizeFreezeState(newValue)
        const entries = sortFreezeEntries(Object.values(normalized))
        setAllEntries(entries)
        const currentTabId = activeTabIdRef.current
        if (currentTabId !== null) {
          setActiveTabEntry(normalized[String(currentTabId)] ?? null)
        }
      }
    )

    return unsubscribe
  }, [])

  const toggleMode = useCallback(
    async (
      mode: FreezeMode
    ): Promise<
      FreezeOperationResult<{ active: boolean; entry: FreezeEntry | null }>
    > => {
      if (!activeTabInfo) {
        return {
          success: false,
          message: "Cannot freeze non-web pages.",
          messageKey: "freezeTab.messages.cannotFreezeNonWeb"
        }
      }

      const result = await toggleTabFreeze(
        activeTabInfo.id,
        activeTabInfo.url,
        activeTabInfo.title,
        mode
      )
      await syncData()
      return result
    },
    [activeTabInfo, syncData]
  )

  const editTabUrl = useCallback(
    async (
      tabId: number,
      rawUrl: string,
      navigate: boolean
    ): Promise<FreezeOperationResult<FreezeEntry>> => {
      const result = await updateProtectedTabUrl(tabId, rawUrl, { navigate })
      await syncData()
      return result
    },
    [syncData]
  )

  const unlockTab = useCallback(
    async (tabId: number): Promise<boolean> => {
      const ok = await disableTabFreeze(tabId)
      await syncData()
      return ok
    },
    [syncData]
  )

  const unlockAllTabs = useCallback(async () => {
    const result = await disableAllTabFreezes()
    await syncData()
    return result
  }, [syncData])

  const switchToTab = useCallback(async (tabId: number): Promise<boolean> => {
    return focusTab(tabId)
  }, [])

  const requestHostAccess = useCallback(async (): Promise<boolean> => {
    const granted = await requestAllSitesHostPermission()
    setHasHostAccess(granted)
    return granted
  }, [])

  const clearPendingUrl = useCallback(() => {
    setPendingUrl("")
  }, [])

  return {
    activeTabInfo,
    activeTabEntry,
    allEntries,
    loading,
    hasHostAccess,
    pendingUrl,
    refresh,
    toggleMode,
    editTabUrl,
    unlockTab,
    unlockAllTabs,
    switchToTab,
    requestHostAccess,
    clearPendingUrl
  }
}
