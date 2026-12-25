import { STORAGE_KEYS } from "./keys"

type StorageAreaName = "local" | "sync"

interface StorageAreaLike {
  get(keys: string | string[]): Promise<Record<string, unknown>>
  set(items: Record<string, unknown>): Promise<void>
  remove(keys: string | string[]): Promise<void>
}

interface StorageChangeLike {
  oldValue?: unknown
  newValue?: unknown
}

interface ExtensionStorageApiLike {
  local?: StorageAreaLike
  sync?: StorageAreaLike
  onChanged?: {
    addListener(
      listener: (
        changes: Record<string, StorageChangeLike>,
        areaName: string
      ) => void
    ): void
    removeListener(
      listener: (
        changes: Record<string, StorageChangeLike>,
        areaName: string
      ) => void
    ): void
  }
}

const SYNC_FALLBACK_KEYS = new Set<string>([
  STORAGE_KEYS.ACTIVE_TAB,
  STORAGE_KEYS.CURRENT_STATE
])

const getStorageApi = (): ExtensionStorageApiLike | null => {
  const g = globalThis as typeof globalThis & {
    browser?: { storage?: ExtensionStorageApiLike }
    chrome?: { storage?: ExtensionStorageApiLike }
  }
  return g.browser?.storage ?? g.chrome?.storage ?? null
}

const getStorageArea = (
  area: StorageAreaName = "local"
): StorageAreaLike | null => {
  const api = getStorageApi()
  return api?.[area] ?? null
}

/**
 * Deserialize values read from extension storage.
 * Preserves backward compatibility with legacy `@plasmohq/storage` entries
 * that stored every value via `JSON.stringify`.
 */
export const deserializeStoredValue = <T>(raw: unknown): T | null => {
  if (raw === undefined || raw === null) {
    return null
  }

  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as T
    } catch {
      return raw as unknown as T
    }
  }

  return raw as T
}

export const getFromStorage = async <T>(key: string): Promise<T | null> => {
  try {
    const localArea = getStorageArea("local")
    if (!localArea) {
      return null
    }

    const result = await localArea.get(key)
    const rawValue = result?.[key]
    if (rawValue !== undefined) {
      return deserializeStoredValue<T>(rawValue)
    }

    // One-time migration fallback for keys previously stored in sync by @plasmohq/storage/hook
    if (SYNC_FALLBACK_KEYS.has(key)) {
      const syncArea = getStorageArea("sync")
      if (syncArea) {
        const syncResult = await syncArea.get(key)
        const syncRaw = syncResult?.[key]
        if (syncRaw !== undefined) {
          const parsed = deserializeStoredValue<T>(syncRaw)
          if (parsed !== null) {
            await localArea.set({ [key]: parsed })
          }
          return parsed
        }
      }
    }

    return null
  } catch (error) {
    console.error("Failed to get value from storage", { key, error })
    return null
  }
}

export const saveToStorage = async <T>(
  key: string,
  value: T
): Promise<boolean> => {
  try {
    const localArea = getStorageArea("local")
    if (!localArea) {
      return false
    }

    await localArea.set({ [key]: value })
    return true
  } catch (error) {
    console.error("Failed to save value to storage", { key, error })
    return false
  }
}

export const removeFromStorage = async (key: string): Promise<boolean> => {
  try {
    const localArea = getStorageArea("local")
    if (!localArea) {
      return false
    }

    await localArea.remove(key)
    return true
  } catch (error) {
    console.error("Failed to remove value from storage", { key, error })
    return false
  }
}

export const subscribeStorageKey = <T>(
  key: string,
  listener: (newValue: T | null, oldValue: T | null) => void
): (() => void) => {
  const api = getStorageApi()
  const onChanged = api?.onChanged
  if (!onChanged) {
    return () => {}
  }

  const handleChange = (
    changes: Record<string, StorageChangeLike>,
    areaName: string
  ) => {
    if (areaName !== "local" || !(key in changes)) {
      return
    }

    const change = changes[key]
    if (!change) {
      return
    }
    listener(
      deserializeStoredValue<T>(change.newValue),
      deserializeStoredValue<T>(change.oldValue)
    )
  }

  onChanged.addListener(handleChange)
  return () => {
    onChanged.removeListener(handleChange)
  }
}
