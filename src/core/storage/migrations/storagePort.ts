import {
  getFromStorage,
  removeFromStorage,
  saveToStorage
} from "../extensionStorage"
import type { MigrationStoragePort } from "./types"

/**
 * Adapts the extension's `chrome.storage.local` wrapper to `MigrationStoragePort`.
 */
export const createExtensionStoragePort = (): MigrationStoragePort => ({
  get: <T>(key: string) => getFromStorage<T>(key),
  set: <T>(key: string, value: T) => saveToStorage<T>(key, value),
  remove: (key: string) => removeFromStorage(key)
})
