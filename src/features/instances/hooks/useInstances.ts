import { useCallback, useEffect, useMemo, useState } from "react"

import {
  DEFAULT_INSTANCE_OPEN_MODE,
  getInstanceOpenMode,
  getLinkedContextMenuInstanceId,
  getMostRecentlyOpened,
  getMostRecentlySaved,
  hasTabGroupsPermission,
  initializeInstanceSystem,
  loadInstances,
  normalizeInstance,
  requestTabGroupsPermission,
  saveInstanceOpenMode,
  STORAGE_KEYS,
  subscribeStorageKey,
  type InstanceOpenMode,
  type InstanceOperationResult,
  type InstanceRecord
} from "../../../core"
import { useToast } from "../../../ui"

export const useInstances = () => {
  const [instances, setInstances] = useState<InstanceRecord[]>([])
  const [linkedInstanceId, setLinkedInstanceId] = useState<string | null>(null)
  const [defaultOpenMode, setDefaultOpenModeState] =
    useState<InstanceOpenMode>(DEFAULT_INSTANCE_OPEN_MODE)
  const [tabGroupsPermitted, setTabGroupsPermitted] = useState(true)
  const [busy, setBusy] = useState(false)

  const toast = useToast()

  const refresh = useCallback(async () => {
    const [all, linked, mode, hasGroupsPerm] = await Promise.all([
      loadInstances(),
      getLinkedContextMenuInstanceId(),
      getInstanceOpenMode(),
      hasTabGroupsPermission()
    ])
    setInstances(all)
    setLinkedInstanceId(linked)
    setDefaultOpenModeState(mode)
    setTabGroupsPermitted(hasGroupsPerm)
  }, [])

  useEffect(() => {
    let active = true

    const bootstrap = async () => {
      await initializeInstanceSystem()
      if (!active) return
      await refresh()
    }

    void bootstrap()

    // Stay in sync with changes triggered from background/context menus or other views
    const unsubInstances = subscribeStorageKey<InstanceRecord[]>(
      STORAGE_KEYS.INSTANCES,
      (next) => {
        if (!active) return
        setInstances(Array.isArray(next) ? next.map(normalizeInstance) : [])
      }
    )
    const unsubLinked = subscribeStorageKey<string | null>(
      STORAGE_KEYS.LINKED_CONTEXT_MENU_INSTANCE,
      (next) => {
        if (!active) return
        setLinkedInstanceId(next ?? null)
      }
    )
    const unsubOpenMode = subscribeStorageKey<InstanceOpenMode>(
      STORAGE_KEYS.INSTANCE_OPEN_MODE,
      (next) => {
        if (!active || !next) return
        setDefaultOpenModeState(next)
      }
    )

    return () => {
      active = false
      unsubInstances()
      unsubLinked()
      unsubOpenMode()
    }
  }, [refresh])

  const mostRecentSaved = useMemo(
    () => getMostRecentlySaved(instances),
    [instances]
  )
  const mostRecentOpened = useMemo(
    () => getMostRecentlyOpened(instances),
    [instances]
  )

  const updateDefaultOpenMode = useCallback(async (mode: InstanceOpenMode) => {
    setDefaultOpenModeState(mode)
    await saveInstanceOpenMode(mode)
  }, [])

  const requestTabGroupsAccess = useCallback(async (): Promise<boolean> => {
    const granted = await requestTabGroupsPermission()
    setTabGroupsPermitted(granted)
    return granted
  }, [])

  const runOperation = useCallback(
    async <T = undefined>(
      operation: () => Promise<InstanceOperationResult<T>>,
      options: { toastVariant?: "success" | "info" } = {}
    ): Promise<InstanceOperationResult<T>> => {
      setBusy(true)
      try {
        const result = await operation()
        if (result.success) {
          if (options.toastVariant === "info") {
            toast.info(result.message)
          } else {
            toast.success(result.message)
          }
          await refresh()
        } else {
          toast.error(result.message)
        }
        return result
      } finally {
        setBusy(false)
      }
    },
    [refresh, toast]
  )

  return {
    instances,
    linkedInstanceId,
    defaultOpenMode,
    tabGroupsPermitted,
    busy,
    mostRecentSaved,
    mostRecentOpened,
    refresh,
    setBusy,
    updateDefaultOpenMode,
    requestTabGroupsAccess,
    runOperation
  }
}
