import { getFreezeTabState, saveFreezeTabState } from "../storage/stateStore"
import type { FreezeEntry, FreezeTabState } from "../types"
import { normalizeFreezeState } from "./freezeDomain"

// Serialize read-modify-write mutations within the current JS context
// so parallel chrome.tabs.onRemoved or batch operations never lose updates.
let mutationQueue: Promise<unknown> = Promise.resolve()

export const loadFreezeState = async (): Promise<FreezeTabState> => {
  const raw = await getFreezeTabState()
  return normalizeFreezeState(raw)
}

export const mutateFreezeState = <T>(
  mutator: (
    current: FreezeTabState
  ) =>
    | Promise<{ next: FreezeTabState; save: boolean; result: T }>
    | { next: FreezeTabState; save: boolean; result: T }
): Promise<T> => {
  const run = async (): Promise<T> => {
    const current = await loadFreezeState()
    const { next, save, result } = await mutator(current)
    if (save) {
      const saved = await saveFreezeTabState(next)
      if (!saved) {
        throw new Error("Failed to persist freeze tab state")
      }
    }
    return result
  }

  const nextPromise = mutationQueue.then(run, run)
  mutationQueue = nextPromise.catch(() => {})
  return nextPromise
}

export const getFreezeEntryById = async (
  tabId: number
): Promise<FreezeEntry | null> => {
  const state = await loadFreezeState()
  return state[String(tabId)] ?? null
}

export const upsertFreezeEntry = async (
  entry: FreezeEntry
): Promise<boolean> => {
  try {
    return await mutateFreezeState((current) => {
      const next: FreezeTabState = {
        ...current,
        [String(entry.tabId)]: entry
      }
      return { next, save: true, result: true }
    })
  } catch (error) {
    console.error(`Failed to save freeze entry for tab ${entry.tabId}`, error)
    return false
  }
}

export const deleteFreezeEntries = async (
  tabIds: number[]
): Promise<{ removed: FreezeEntry[]; success: boolean }> => {
  if (tabIds.length === 0) {
    return { removed: [], success: true }
  }

  try {
    return await mutateFreezeState((current) => {
      const next: FreezeTabState = { ...current }
      const removed: FreezeEntry[] = []

      for (const tabId of tabIds) {
        const key = String(tabId)
        const existing = next[key]
        if (existing) {
          removed.push(existing)
          delete next[key]
        }
      }

      return {
        next,
        save: removed.length > 0,
        result: { removed, success: true }
      }
    })
  } catch (error) {
    console.error("Failed to delete freeze entries", error)
    return { removed: [], success: false }
  }
}
