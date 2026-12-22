import { describe, expect, it, vi } from "vitest"

import { STORAGE_KEYS } from "../keys"
import { runAppStorageMigrations } from "./index"
import { runStorageMigrations } from "./runner"
import type { MigrationStoragePort, StorageMigration } from "./types"

const createMemoryStoragePort = (
  initial: Record<string, unknown> = {}
): {
  port: MigrationStoragePort
  data: Map<string, unknown>
} => {
  const data = new Map<string, unknown>(Object.entries(initial))
  const get = vi.fn(async (key: string) =>
    data.has(key) ? data.get(key) : null
  )
  const set = vi.fn(async (key: string, value: unknown) => {
    data.set(key, value)
    return true
  })
  const remove = vi.fn(async (key: string) => {
    data.delete(key)
    return true
  })
  const port: MigrationStoragePort = {
    get: get as MigrationStoragePort["get"],
    set: set as MigrationStoragePort["set"],
    remove
  }
  return { port, data }
}

describe("runStorageMigrations", () => {
  it("runs pending migrations in ascending version order and checkpoints each step", async () => {
    const order: string[] = []
    const { port, data } = createMemoryStoragePort()

    const migrations: StorageMigration[] = [
      {
        version: 3,
        id: "m3",
        description: "step 3",
        up: async (s) => {
          order.push("m3")
          await s.set("step3", true)
        }
      },
      {
        version: 2,
        id: "m2",
        description: "step 2",
        up: async (s) => {
          order.push("m2")
          await s.set("step2", true)
        }
      }
    ]

    const result = await runStorageMigrations(port, migrations)

    expect(order).toEqual(["m2", "m3"])
    expect(result).toEqual({
      fromVersion: 0,
      toVersion: 3,
      appliedIds: ["m2", "m3"],
      skipped: false
    })
    expect(data.get(STORAGE_KEYS.STORAGE_SCHEMA_VERSION)).toBe(3)
    expect(data.get("step2")).toBe(true)
    expect(data.get("step3")).toBe(true)
  })

  it("skips migrations already applied when schema version is current", async () => {
    const { port } = createMemoryStoragePort({
      [STORAGE_KEYS.STORAGE_SCHEMA_VERSION]: 2
    })
    const up = vi.fn(async () => {})

    const result = await runStorageMigrations(port, [
      { version: 2, id: "m2", description: "already done", up }
    ])

    expect(up).not.toHaveBeenCalled()
    expect(result).toEqual({
      fromVersion: 2,
      toVersion: 2,
      appliedIds: [],
      skipped: true
    })
  })

  it("stops and preserves last completed version when a migration throws", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})
    const { port, data } = createMemoryStoragePort()

    const result = await runStorageMigrations(port, [
      {
        version: 2,
        id: "m2",
        description: "succeeds",
        up: async (s) => {
          await s.set("ok", true)
        }
      },
      {
        version: 3,
        id: "m3",
        description: "fails",
        up: async () => {
          throw new Error("boom")
        }
      }
    ])

    expect(result).toMatchObject({
      fromVersion: 0,
      toVersion: 2,
      appliedIds: ["m2"],
      skipped: false,
      error: "boom"
    })
    expect(data.get(STORAGE_KEYS.STORAGE_SCHEMA_VERSION)).toBe(2)
    expect(data.get("ok")).toBe(true)
    errorSpy.mockRestore()
  })

  it("fails gracefully without advancing version when version stamp write fails", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})
    const { port, data } = createMemoryStoragePort()
    const origSet = port.set
    port.set = vi.fn(async <T>(key: string, value: T) => {
      if (key === STORAGE_KEYS.STORAGE_SCHEMA_VERSION) {
        return false
      }
      return origSet(key, value)
    })

    const result = await runStorageMigrations(port, [
      {
        version: 2,
        id: "m2",
        description: "cannot stamp",
        up: async () => {}
      }
    ])

    expect(result.error).toContain("storageSchemaVersion=2")
    expect(result.toVersion).toBe(0)
    expect(data.has(STORAGE_KEYS.STORAGE_SCHEMA_VERSION)).toBe(false)
    errorSpy.mockRestore()
  })

  it("rejects duplicate or non-positive migration versions", async () => {
    const { port } = createMemoryStoragePort()

    await expect(
      runStorageMigrations(port, [
        { version: 0, id: "bad", description: "", up: async () => {} }
      ])
    ).rejects.toThrow(/Invalid migration version/)

    await expect(
      runStorageMigrations(port, [
        { version: 2, id: "a", description: "", up: async () => {} },
        { version: 2, id: "b", description: "", up: async () => {} }
      ])
    ).rejects.toThrow(/Duplicate migration version/)
  })

  it("deduplicates concurrent runAppStorageMigrations calls via single-flight lock", async () => {
    const [first, second] = await Promise.all([
      runAppStorageMigrations(),
      runAppStorageMigrations()
    ])
    expect(first).toEqual(second)
    expect(first.toVersion).toBe(2)
  })
})
