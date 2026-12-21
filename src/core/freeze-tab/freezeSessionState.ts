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

export const recordTabGesture = async (
  tabId: number,
  timestamp = Date.now()
): Promise<void> => {
  const map = await readSessionMap<number>(SESSION_KEY_GESTURES)
  map[String(tabId)] = timestamp
  await writeSessionMap(SESSION_KEY_GESTURES, map)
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
  const map = await readSessionMap<number>(SESSION_KEY_GESTURES)
  const key = String(tabId)
  if (key in map) {
    delete map[key]
    await writeSessionMap(SESSION_KEY_GESTURES, map)
  }
}

export const markRuleSuspended = async (
  tabId: number,
  timestamp = Date.now()
): Promise<void> => {
  const map = await readSessionMap<number>(SESSION_KEY_SUSPENDED)
  map[String(tabId)] = timestamp
  await writeSessionMap(SESSION_KEY_SUSPENDED, map)
}

export const isRuleSuspended = async (
  tabId: number,
  now = Date.now(),
  ttlMs = FREEZE_SUSPEND_AUTO_RESTORE_MS * 4
): Promise<boolean> => {
  const map = await readSessionMap<number>(SESSION_KEY_SUSPENDED)
  const ts = map[String(tabId)]
  if (typeof ts !== "number") return false
  if (now - ts > ttlMs) {
    delete map[String(tabId)]
    await writeSessionMap(SESSION_KEY_SUSPENDED, map)
    return false
  }
  return true
}

export const clearRuleSuspended = async (tabId: number): Promise<void> => {
  const map = await readSessionMap<number>(SESSION_KEY_SUSPENDED)
  const key = String(tabId)
  if (key in map) {
    delete map[key]
    await writeSessionMap(SESSION_KEY_SUSPENDED, map)
  }
}

export const markTabInitializing = async (
  tabId: number,
  targetUrl: string,
  timestamp = Date.now()
): Promise<void> => {
  const map = await readSessionMap<InitializingRecord>(SESSION_KEY_INITIALIZING)
  map[String(tabId)] = { targetUrl, timestamp }
  await writeSessionMap(SESSION_KEY_INITIALIZING, map)
}

export const getTabInitializing = async (
  tabId: number,
  now = Date.now(),
  ttlMs = FREEZE_INITIALIZING_TTL_MS
): Promise<InitializingRecord | null> => {
  const map = await readSessionMap<InitializingRecord>(SESSION_KEY_INITIALIZING)
  const record = map[String(tabId)]
  if (!record || typeof record.timestamp !== "number") return null
  if (now - record.timestamp > ttlMs) {
    delete map[String(tabId)]
    await writeSessionMap(SESSION_KEY_INITIALIZING, map)
    return null
  }
  return record
}

export const clearTabInitializing = async (tabId: number): Promise<void> => {
  const map = await readSessionMap<InitializingRecord>(SESSION_KEY_INITIALIZING)
  const key = String(tabId)
  if (key in map) {
    delete map[key]
    await writeSessionMap(SESSION_KEY_INITIALIZING, map)
  }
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
