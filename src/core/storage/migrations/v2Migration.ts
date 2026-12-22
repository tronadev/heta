import { isValidInstanceOpenMode } from "../../constants/instance"
import { LEGACY_STORAGE_KEYS, STORAGE_KEYS } from "../keys"
import {
  migrateLegacyCurrentState,
  migrateLegacyInstanceRecord,
  migrateLegacyProfileRecord
} from "./legacyTransformers"
import type { MigrationStoragePort, StorageMigration } from "./types"

const assertSaved = (saved: boolean, label: string): void => {
  if (!saved) {
    throw new Error(`Failed to persist migrated ${label}.`)
  }
}

const migrateCurrentState = async (
  storage: MigrationStoragePort
): Promise<void> => {
  const [rawState, legacyBlocked, legacyRedirect] = await Promise.all([
    storage.get<unknown>(STORAGE_KEYS.CURRENT_STATE),
    storage.get<unknown>(LEGACY_STORAGE_KEYS.BLOCKED_DOMAINS),
    storage.get<unknown>(LEGACY_STORAGE_KEYS.REDIRECT_RULES)
  ])

  const { next, changed } = migrateLegacyCurrentState(
    rawState,
    legacyBlocked,
    legacyRedirect
  )

  if (changed) {
    const saved = await storage.set(STORAGE_KEYS.CURRENT_STATE, next)
    assertSaved(saved, STORAGE_KEYS.CURRENT_STATE)
  }

  // Only remove legacy top-level keys after currentState is safely persisted.
  if (legacyBlocked !== null) {
    await storage.remove(LEGACY_STORAGE_KEYS.BLOCKED_DOMAINS)
  }
  if (legacyRedirect !== null) {
    await storage.remove(LEGACY_STORAGE_KEYS.REDIRECT_RULES)
  }
}

const migrateInstanceOpenMode = async (
  storage: MigrationStoragePort
): Promise<void> => {
  const [openMode, legacyAppend] = await Promise.all([
    storage.get<unknown>(STORAGE_KEYS.INSTANCE_OPEN_MODE),
    storage.get<unknown>(LEGACY_STORAGE_KEYS.INSTANCE_APPEND_MODE)
  ])

  if (!isValidInstanceOpenMode(openMode) && typeof legacyAppend === "boolean") {
    const migrated = legacyAppend ? "append" : "replace"
    const saved = await storage.set(STORAGE_KEYS.INSTANCE_OPEN_MODE, migrated)
    assertSaved(saved, STORAGE_KEYS.INSTANCE_OPEN_MODE)
  }

  if (legacyAppend !== null) {
    await storage.remove(LEGACY_STORAGE_KEYS.INSTANCE_APPEND_MODE)
  }
}

const migrateInstances = async (
  storage: MigrationStoragePort
): Promise<void> => {
  const rawInstances = await storage.get<unknown>(STORAGE_KEYS.INSTANCES)
  if (!Array.isArray(rawInstances)) {
    return
  }

  let changed = false
  const nextInstances = rawInstances.map((item) => {
    const result = migrateLegacyInstanceRecord(item)
    if (result.changed) {
      changed = true
    }
    return result.next
  })

  if (changed) {
    const saved = await storage.set(STORAGE_KEYS.INSTANCES, nextInstances)
    assertSaved(saved, STORAGE_KEYS.INSTANCES)
  }

  if (rawInstances.length > 0) {
    const initialized = await storage.get<boolean>(
      STORAGE_KEYS.INSTANCES_INITIALIZED
    )
    if (initialized !== true) {
      const saved = await storage.set(STORAGE_KEYS.INSTANCES_INITIALIZED, true)
      assertSaved(saved, STORAGE_KEYS.INSTANCES_INITIALIZED)
    }
  }
}

const migrateProfiles = async (
  storage: MigrationStoragePort
): Promise<void> => {
  const rawProfiles = await storage.get<unknown>(STORAGE_KEYS.PROFILES)
  if (!Array.isArray(rawProfiles)) {
    return
  }

  let changed = false
  const nextProfiles = rawProfiles.map((item) => {
    const result = migrateLegacyProfileRecord(item)
    if (result.changed) {
      changed = true
    }
    return result.next
  })

  if (changed) {
    const saved = await storage.set(STORAGE_KEYS.PROFILES, nextProfiles)
    assertSaved(saved, STORAGE_KEYS.PROFILES)
  }
}

/**
 * Upgrades persisted v1.0/v1.1.0 storage layouts to v2.0.0:
 * - Merges top-level rule keys & flat batch fields into `currentState`
 * - Migrates `instanceAppendMode` boolean to `instanceOpenMode`
 * - Remaps MUI instance icons & Material colors to v2 tokens
 * - Unwraps `profile.data.instances` `{ appendMode, value }` wrappers
 */
export const v2Migration: StorageMigration = {
  version: 2,
  id: "v1-to-v2-storage",
  description:
    "Migrate Heta v1.1.0 storage keys, profiles, instance icons/colors, and open mode to v2.0.0 schema.",
  async up(storage: MigrationStoragePort): Promise<void> {
    await migrateCurrentState(storage)
    await migrateInstanceOpenMode(storage)
    await migrateInstances(storage)
    await migrateProfiles(storage)
  }
}
