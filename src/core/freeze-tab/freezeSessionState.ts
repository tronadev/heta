import {
  FREEZE_GESTURE_WINDOW_MS,
  FREEZE_INITIALIZING_TTL_MS,
  FREEZE_SUSPEND_AUTO_RESTORE_MS
} from "./freezeModes"

const SESSION_KEY_GESTURES = "hetaFreezeGestures"
const SESSION_KEY_SUSPENDED = "hetaFreezeSuspended"
const SESSION_KEY_INITIALIZING = "hetaFreezeInitializing"

interface InitializingRecord {
  targetUrl: string
  timestamp: number
}

interface SessionStorageAreaLike {
  get(keys: string | string[]): Promise<Record<string, unknown>>
  set(items: Record<string, unknown>): Promise<void>
}

const getSessionArea = (): SessionStorageAreaLike | null => {
  const g = globalThis as typeof globalThis & {
    browser?: { storage?: { session?: SessionStorageAreaLike } }
    chrome?: { storage?: { session?: SessionStorageAreaLike } }
  }
  const area = g.browser?.storage?.session ?? g.chrome?.storage?.session
  if (area && typeof area.get === "function" && typeof area.set === "function") {
    return area
  }
  return null
}

// Fallback in-memory maps when storage.session is unavailable
const fallbackStore = new Map<string, Record<string, unknown>>()

// Serialize read-modify-write mutations per session key so concurrent
// gestures or tab-close events never overwrite or resurrect sibling keys.
let sessionMutationQueue: Promise<unknown> = Promise.resolve()

const readSessionMap = async <T>(key: string): Promise<Record<string, T>> => {
  const area = getSessionArea()
  if (area) {
    try {
      const result = await area.get(key)
      const raw = result?.[key]
      if (raw && typeof raw === "object" && !Array.isArray(raw)) {
        return { ...(raw as Record<string, T>) }
      }
      return {}
    } catch {
      // Fall through to in-memory store
    }
  }

  const cached = fallbackStore.get(key)
  return cached ? { ...(cached as Record<string, T>) } : {}
}

const writeSessionMap = async <T>(
  key: string,
  map: Record<string, T>
): Promise<void> => {
  const area = getSessionArea()
  if (area) {
    try {
      await area.set({ [key]: map })
      return
    } catch {
      // Fall through to in-memory store
    }
  }

  fallbackStore.set(key, { ...map })
}

const mutateSessionMap = <T, R>(
  key: string,
  mutator: (map: Record<string, T>) => { save: boolean; result: R }
): Promise<R> => {
  const run = async (): Promise<R> => {
    const map = await readSessionMap<T>(key)
    const { save, result } = mutator(map)
    if (save) {
      await writeSessionMap(key, map)
    }
    return result
  }

  const nextPromise = sessionMutationQueue.then(run, run)
  sessionMutationQueue = nextPromise.catch(() => {})
  return nextPromise
}

export const recordTabGesture = async (
  tabId: number,
  timestamp = Date.now()
): Promise<void> => {
  await mutateSessionMap<number, void>(SESSION_KEY_GESTURES, (map) => {
    map[String(tabId)] = timestamp
    return { save: true, result: undefined }
  })
}

export const getTabGesture = async (tabId: number): Promise<number> => {
  const map = await readSessionMap<number>(SESSION_KEY_GESTURES)
  return typeof map[String(tabId)] === "number" ? map[String(tabId)] : 0
}

export const hasRecentTabGesture = async (
  tabId: number,
  now = Date.now(),
  windowMs = FREEZE_GESTURE_WINDOW_MS
): Promise<boolean> => {
  const ts = await getTabGesture(tabId)
  return ts > 0 && now - ts < windowMs
}

export const clearTabGesture = async (tabId: number): Promise<void> => {
  await mutateSessionMap<number, void>(SESSION_KEY_GESTURES, (map) => {
    const key = String(tabId)
    if (key in map) {
      delete map[key]
      return { save: true, result: undefined }
    }
    return { save: false, result: undefined }
  })
}

export const markRuleSuspended = async (
  tabId: number,
  timestamp = Date.now()
): Promise<void> => {
  await mutateSessionMap<number, void>(SESSION_KEY_SUSPENDED, (map) => {
    map[String(tabId)] = timestamp
    return { save: true, result: undefined }
  })
}

export const isRuleSuspended = async (
  tabId: number,
  now = Date.now(),
  ttlMs = FREEZE_SUSPEND_AUTO_RESTORE_MS * 4
): Promise<boolean> => {
  return mutateSessionMap<number, boolean>(SESSION_KEY_SUSPENDED, (map) => {
    const key = String(tabId)
    const ts = map[key]
    if (typeof ts !== "number") {
      return { save: false, result: false }
    }
    if (now - ts > ttlMs) {
      delete map[key]
      return { save: true, result: false }
    }
    return { save: false, result: true }
  })
}

export const clearRuleSuspended = async (tabId: number): Promise<void> => {
  await mutateSessionMap<number, void>(SESSION_KEY_SUSPENDED, (map) => {
    const key = String(tabId)
    if (key in map) {
      delete map[key]
      return { save: true, result: undefined }
    }
    return { save: false, result: undefined }
  })
}

export const markTabInitializing = async (
  tabId: number,
  targetUrl: string,
  timestamp = Date.now()
): Promise<void> => {
  await mutateSessionMap<InitializingRecord, void>(
    SESSION_KEY_INITIALIZING,
    (map) => {
      map[String(tabId)] = { targetUrl, timestamp }
      return { save: true, result: undefined }
    }
  )
}

export const getTabInitializing = async (
  tabId: number,
  now = Date.now(),
  ttlMs = FREEZE_INITIALIZING_TTL_MS
): Promise<InitializingRecord | null> => {
  return mutateSessionMap<InitializingRecord, InitializingRecord | null>(
    SESSION_KEY_INITIALIZING,
    (map) => {
      const key = String(tabId)
      const record = map[key]
      if (!record || typeof record.timestamp !== "number") {
        return { save: false, result: null }
      }
      if (now - record.timestamp > ttlMs) {
        delete map[key]
        return { save: true, result: null }
      }
      return { save: false, result: record }
    }
  )
}

export const clearTabInitializing = async (tabId: number): Promise<void> => {
  await mutateSessionMap<InitializingRecord, void>(
    SESSION_KEY_INITIALIZING,
    (map) => {
      const key = String(tabId)
      if (key in map) {
        delete map[key]
        return { save: true, result: undefined }
      }
      return { save: false, result: undefined }
    }
  )
}

export const clearTabSessionState = async (tabId: number): Promise<void> => {
  await Promise.all([
    clearTabGesture(tabId),
    clearRuleSuspended(tabId),
    clearTabInitializing(tabId)
  ])
}

export const resetFallbackFreezeSessionState = (): void => {
  fallbackStore.clear()
}
