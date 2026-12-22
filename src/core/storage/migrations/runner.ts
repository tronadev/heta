import { STORAGE_KEYS } from "../keys"
import type {
  MigrationRunResult,
  MigrationStoragePort,
  StorageMigration
} from "./types"

const normalizeSchemaVersion = (raw: unknown): number =>
  typeof raw === "number" && Number.isInteger(raw) && raw > 0 ? raw : 0

const sortAndValidateMigrations = (
  migrations: readonly StorageMigration[]
): StorageMigration[] => {
  const seenVersions = new Set<number>()
  for (const migration of migrations) {
    if (!Number.isInteger(migration.version) || migration.version <= 0) {
      throw new Error(
        `Invalid migration version "${migration.version}" for "${migration.id}".`
      )
    }
    if (seenVersions.has(migration.version)) {
      throw new Error(
        `Duplicate migration version "${migration.version}" detected.`
      )
    }
    seenVersions.add(migration.version)
  }

  return [...migrations].sort((a, b) => a.version - b.version)
}

/**
 * Executes pending migrations sequentially in ascending version order.
 * Checkpoints `storageSchemaVersion` after each completed step and never
 * advances the version if a step fails.
 */
export const runStorageMigrations = async (
  storage: MigrationStoragePort,
  migrations: readonly StorageMigration[]
): Promise<MigrationRunResult> => {
  const ordered = sortAndValidateMigrations(migrations)
  const rawVersion = await storage.get<number>(
    STORAGE_KEYS.STORAGE_SCHEMA_VERSION
  )
  const fromVersion = normalizeSchemaVersion(rawVersion)
  const pending = ordered.filter((m) => m.version > fromVersion)

  if (pending.length === 0) {
    return {
      fromVersion,
      toVersion: fromVersion,
      appliedIds: [],
      skipped: true
    }
  }

  let toVersion = fromVersion
  const appliedIds: string[] = []

  for (const migration of pending) {
    try {
      await migration.up(storage)
      const stamped = await storage.set(
        STORAGE_KEYS.STORAGE_SCHEMA_VERSION,
        migration.version
      )
      if (!stamped) {
        throw new Error(
          `Failed to persist storageSchemaVersion=${migration.version}.`
        )
      }
      toVersion = migration.version
      appliedIds.push(migration.id)
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown migration error"
      console.error("Storage migration failed", {
        migrationId: migration.id,
        targetVersion: migration.version,
        fromVersion,
        error
      })
      return {
        fromVersion,
        toVersion,
        appliedIds,
        skipped: false,
        error: message
      }
    }
  }

  return {
    fromVersion,
    toVersion,
    appliedIds,
    skipped: false
  }
}
