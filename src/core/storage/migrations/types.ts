/**
 * Minimal storage contract required by schema migrations (ISP/DIP).
 */
export interface MigrationStoragePort {
  get<T>(key: string): Promise<T | null>
  set<T>(key: string, value: T): Promise<boolean>
  remove(key: string): Promise<boolean>
}

/**
 * A single versioned, idempotent storage migration step (OCP/LSP).
 */
export interface StorageMigration {
  readonly version: number
  readonly id: string
  readonly description: string
  up(storage: MigrationStoragePort): Promise<void>
}

export interface MigrationRunResult {
  fromVersion: number
  toVersion: number
  appliedIds: string[]
  skipped: boolean
  error?: string
}
