import { runStorageMigrations } from "./runner"
import { createExtensionStoragePort } from "./storagePort"
import type { MigrationRunResult, StorageMigration } from "./types"
import { v2Migration } from "./v2Migration"

export * from "./legacyTransformers"
export * from "./runner"
export * from "./storagePort"
export * from "./types"
export * from "./v2Migration"

export const STORAGE_MIGRATIONS: readonly StorageMigration[] = [v2Migration]
export const CURRENT_STORAGE_SCHEMA_VERSION = 2

let inFlightMigration: Promise<MigrationRunResult> | null = null

/**
 * Runs all pending storage migrations with a single-flight lock so concurrent
 * lifecycle triggers never execute overlapping writes.
 */
export const runAppStorageMigrations = (): Promise<MigrationRunResult> => {
  if (!inFlightMigration) {
    inFlightMigration = runStorageMigrations(
      createExtensionStoragePort(),
      STORAGE_MIGRATIONS
    ).finally(() => {
      inFlightMigration = null
    })
  }
  return inFlightMigration
}
