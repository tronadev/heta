import { describe, expect, it, vi } from "vitest"

import { mapInstanceColorToTabGroupColor } from "../../constants/instance"
import { LEGACY_STORAGE_KEYS, STORAGE_KEYS } from "../keys"
import { runStorageMigrations } from "./runner"
import type { MigrationStoragePort } from "./types"
import { v2Migration } from "./v2Migration"

const createSpyStorage = (initial: Record<string, unknown> = {}) => {
  const data = new Map<string, unknown>(Object.entries(initial))
  const port: MigrationStoragePort = {
    get: vi.fn(async (key: string) =>
      data.has(key) ? data.get(key) : null
    ) as MigrationStoragePort["get"],
    set: vi.fn(async (key: string, value: unknown) => {
      data.set(key, value)
      return true
    }) as MigrationStoragePort["set"],
    remove: vi.fn(async (key: string) => {
      data.delete(key)
      return true
    })
  }
  return { port, data }
}

describe("v2Migration (v1.1.0 -> v2.0.0)", () => {
  it("migrates a full v1.1.0 storage snapshot cleanly without data loss", async () => {
    const { port, data } = createSpyStorage({
      [STORAGE_KEYS.CURRENT_STATE]: {
        exportFormat: "<url>",
        urlPattern: "https://example.com/(*)",
        startId: "1",
        endId: "5",
        batchSize: 10,
        blockedDomains: [],
        redirectRules: []
      },
      [LEGACY_STORAGE_KEYS.BLOCKED_DOMAINS]: [
        { id: "b1", domain: "ads.com", modifiedAt: "2026-01-01T00:00:00.000Z" }
      ],
      [LEGACY_STORAGE_KEYS.REDIRECT_RULES]: [
        {
          id: "r1",
          fromUrl: "old.com",
          toUrl: "https://new.com",
          modifiedAt: "2026-01-01T00:00:00.000Z"
        }
      ],
      [LEGACY_STORAGE_KEYS.INSTANCE_APPEND_MODE]: false,
      [STORAGE_KEYS.INSTANCES]: [
        {
          id: "i1",
          name: "Work",
          color: "#1976d2",
          icon: "WorkIcon",
          tabs: [{ url: "https://github.com", title: "GitHub", groupId: null }],
          createdAt: "2026-01-01T00:00:00.000Z",
          modifiedAt: "2026-01-01T00:00:00.000Z",
          lastSavedAt: "2026-01-01T00:00:00.000Z",
          lastOpenedAt: null
        }
      ],
      [STORAGE_KEYS.PROFILES]: [
        {
          id: "p1",
          name: "Legacy Profile",
          description: "From v1.1",
          modifiedAt: "2026-01-01T00:00:00.000Z",
          data: {
            exportFormat: "<title> - <url>",
            urlPattern: "https://legacy.example/(*)",
            instances: {
              appendMode: true,
              value: [
                {
                  id: "pi1",
                  name: "Default",
                  color: "#66BB6A",
                  icon: "WorkspacesIcon",
                  tabs: [
                    {
                      url: "https://docs.example.com",
                      title: "Docs",
                      groupId: null
                    }
                  ],
                  createdAt: "2026-01-01T00:00:00.000Z",
                  modifiedAt: "2026-01-01T00:00:00.000Z",
                  lastSavedAt: null,
                  lastOpenedAt: null
                }
              ]
            }
          }
        }
      ]
    })

    const result = await runStorageMigrations(port, [v2Migration])
    expect(result.error).toBeUndefined()
    expect(result.toVersion).toBe(2)
    expect(result.appliedIds).toEqual(["v1-to-v2-storage"])

    // currentState merged legacy rules and promoted root batch fields
    expect(data.get(STORAGE_KEYS.CURRENT_STATE)).toEqual({
      exportFormat: "<url>",
      batchUrl: {
        urlPattern: "https://example.com/(*)",
        startId: "1",
        endId: "5",
        batchSize: 10
      },
      blockedDomains: [
        { id: "b1", domain: "ads.com", modifiedAt: "2026-01-01T00:00:00.000Z" }
      ],
      redirectRules: [
        {
          id: "r1",
          fromUrl: "old.com",
          toUrl: "https://new.com",
          modifiedAt: "2026-01-01T00:00:00.000Z"
        }
      ]
    })

    // Legacy top-level keys cleaned up
    expect(data.has(LEGACY_STORAGE_KEYS.BLOCKED_DOMAINS)).toBe(false)
    expect(data.has(LEGACY_STORAGE_KEYS.REDIRECT_RULES)).toBe(false)
    expect(data.has(LEGACY_STORAGE_KEYS.INSTANCE_APPEND_MODE)).toBe(false)

    // instanceOpenMode migrated and instancesInitialized marked
    expect(data.get(STORAGE_KEYS.INSTANCE_OPEN_MODE)).toBe("replace")
    expect(data.get(STORAGE_KEYS.INSTANCES_INITIALIZED)).toBe(true)

    // Instances icon & color remapped
    const instances = data.get(STORAGE_KEYS.INSTANCES) as Array<
      Record<string, unknown>
    >
    expect(instances[0]).toMatchObject({
      icon: "briefcase",
      color: "#2563eb"
    })

    // Profiles unwrapped v1.1 instances wrapper & remapped embedded icons/colors
    const profiles = data.get(STORAGE_KEYS.PROFILES) as Array<{
      data: Record<string, unknown>
    }>
    expect(profiles[0]?.data.instanceOpenMode).toBe("append")
    expect(profiles[0]?.data.urlPattern).toBeUndefined()
    expect(profiles[0]?.data.batchUrl).toEqual({
      urlPattern: "https://legacy.example/(*)"
    })
    expect(profiles[0]?.data.instances).toEqual([
      expect.objectContaining({
        id: "pi1",
        icon: "grid",
        color: "#16a34a"
      })
    ])
  })

  it("does not overwrite non-empty v2 rules with stale top-level legacy keys", async () => {
    const { port, data } = createSpyStorage({
      [STORAGE_KEYS.CURRENT_STATE]: {
        blockedDomains: [{ id: "v2", domain: "new-block.com", modifiedAt: "" }],
        redirectRules: [
          {
            id: "v2r",
            fromUrl: "a.com",
            toUrl: "https://b.com",
            modifiedAt: ""
          }
        ]
      },
      [LEGACY_STORAGE_KEYS.BLOCKED_DOMAINS]: [
        { id: "old", domain: "stale-block.com", modifiedAt: "" }
      ],
      [LEGACY_STORAGE_KEYS.REDIRECT_RULES]: [
        {
          id: "oldr",
          fromUrl: "x.com",
          toUrl: "https://y.com",
          modifiedAt: ""
        }
      ],
      [STORAGE_KEYS.INSTANCE_OPEN_MODE]: "new-window",
      [LEGACY_STORAGE_KEYS.INSTANCE_APPEND_MODE]: false
    })

    await runStorageMigrations(port, [v2Migration])

    const state = data.get(STORAGE_KEYS.CURRENT_STATE) as {
      blockedDomains: Array<{ id: string }>
      redirectRules: Array<{ id: string }>
    }
    expect(state.blockedDomains.map((d) => d.id)).toEqual(["v2"])
    expect(state.redirectRules.map((r) => r.id)).toEqual(["v2r"])
    expect(data.get(STORAGE_KEYS.INSTANCE_OPEN_MODE)).toBe("new-window")
    expect(data.has(LEGACY_STORAGE_KEYS.BLOCKED_DOMAINS)).toBe(false)
    expect(data.has(LEGACY_STORAGE_KEYS.REDIRECT_RULES)).toBe(false)
    expect(data.has(LEGACY_STORAGE_KEYS.INSTANCE_APPEND_MODE)).toBe(false)
  })

  it("performs zero data writes on a fresh install and only stamps schema version", async () => {
    const { port, data } = createSpyStorage()

    const result = await runStorageMigrations(port, [v2Migration])

    expect(result.toVersion).toBe(2)
    expect(port.set).toHaveBeenCalledTimes(1)
    expect(port.set).toHaveBeenCalledWith(
      STORAGE_KEYS.STORAGE_SCHEMA_VERSION,
      2
    )
    expect(port.remove).not.toHaveBeenCalled()
    expect(data.size).toBe(1)
  })

  it("preserves custom hex colors and tab groups idempotently on v2 data", async () => {
    const v2Instance = {
      id: "i2",
      name: "Custom",
      color: "#123456",
      icon: "code",
      tabs: [
        {
          url: "https://example.com",
          title: "Example",
          groupId: 1,
          groupKey: "g1"
        }
      ],
      groups: [{ id: "g1", title: "Docs", color: "blue", collapsed: false }],
      createdAt: "2026-06-01T00:00:00.000Z",
      modifiedAt: "2026-06-01T00:00:00.000Z",
      lastSavedAt: "2026-06-01T00:00:00.000Z",
      lastOpenedAt: null
    }

    const { port, data } = createSpyStorage({
      [STORAGE_KEYS.INSTANCES]: [v2Instance],
      [STORAGE_KEYS.INSTANCES_INITIALIZED]: true
    })

    await runStorageMigrations(port, [v2Migration])

    expect(port.set).toHaveBeenCalledTimes(1)
    expect(port.set).toHaveBeenCalledWith(
      STORAGE_KEYS.STORAGE_SCHEMA_VERSION,
      2
    )
    expect(data.get(STORAGE_KEYS.INSTANCES)).toEqual([v2Instance])
  })

  it("keeps legacy keys intact if persisting currentState fails", async () => {
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {})
    const { port, data } = createSpyStorage({
      [LEGACY_STORAGE_KEYS.BLOCKED_DOMAINS]: [
        { id: "b1", domain: "keep-me.com", modifiedAt: "" }
      ]
    })

    const origSet = port.set
    port.set = vi.fn(async <T>(key: string, value: T) => {
      if (key === STORAGE_KEYS.CURRENT_STATE) {
        return false
      }
      return origSet(key, value)
    })

    const result = await runStorageMigrations(port, [v2Migration])

    expect(result.error).toContain("currentState")
    expect(result.toVersion).toBe(0)
    expect(data.has(LEGACY_STORAGE_KEYS.BLOCKED_DOMAINS)).toBe(true)
    expect(port.remove).not.toHaveBeenCalledWith(
      LEGACY_STORAGE_KEYS.BLOCKED_DOMAINS
    )
    errorSpy.mockRestore()
  })

  it("maps legacy v1.1.0 hex colors to browser tab group colors", () => {
    expect(mapInstanceColorToTabGroupColor("#1976d2")).toBe("blue")
    expect(mapInstanceColorToTabGroupColor("#66BB6A")).toBe("green")
    expect(mapInstanceColorToTabGroupColor("#EF5350")).toBe("red")
    expect(mapInstanceColorToTabGroupColor("#000000")).toBe("grey")
  })
})
