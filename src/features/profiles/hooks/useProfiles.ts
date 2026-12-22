import { useCallback, useEffect, useMemo, useState } from "react"

import {
  getActiveProfileId,
  STORAGE_KEYS,
  subscribeStorageKey,
  type ProfileOperationResult,
  type ProfileRecord
} from "../../../core"
import { normalizeProfileRecord, sortProfiles } from "../profileDomain"
import { loadProfiles } from "../profileRepository"

export const useProfiles = () => {
  const [profiles, setProfiles] = useState<ProfileRecord[]>([])
  const [activeProfileId, setActiveProfileId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const refresh = useCallback(async () => {
    const [loadedProfiles, active] = await Promise.all([
      loadProfiles(),
      getActiveProfileId()
    ])
    setProfiles(loadedProfiles)
    setActiveProfileId(active)
  }, [])

  useEffect(() => {
    let active = true

    void refresh()

    const unsubProfiles = subscribeStorageKey<ProfileRecord[]>(
      STORAGE_KEYS.PROFILES,
      (next) => {
        if (!active) return
        if (!Array.isArray(next)) {
          setProfiles([])
          return
        }
        setProfiles(
          next
            .map(normalizeProfileRecord)
            .filter((item): item is ProfileRecord => item !== null)
        )
      }
    )

    const unsubActive = subscribeStorageKey<string | null>(
      STORAGE_KEYS.ACTIVE_PROFILE,
      (next) => {
        if (!active) return
        setActiveProfileId(next ?? null)
      }
    )

    return () => {
      active = false
      unsubProfiles()
      unsubActive()
    }
  }, [refresh])

  const sortedProfiles = useMemo(
    () => sortProfiles(profiles, activeProfileId),
    [profiles, activeProfileId]
  )

  const runOperation = useCallback(
    async <T = undefined>(
      operation: () => Promise<ProfileOperationResult<T>>
    ): Promise<ProfileOperationResult<T>> => {
      setBusy(true)
      try {
        const result = await operation()
        if (result.success) {
          await refresh()
        }
        return result
      } finally {
        setBusy(false)
      }
    },
    [refresh]
  )

  return {
    profiles,
    sortedProfiles,
    activeProfileId,
    busy,
    refresh,
    runOperation
  }
}
