import { describe, expect, it, vi } from "vitest"

import {
  ALL_SITES_ORIGINS,
  getDeclaredManifestPermissions,
  hasAllSitesHostPermission,
  hasTabGroupsPermission,
  requestAllSitesHostPermission,
  requestTabGroupsPermission,
  TAB_GROUPS_PERMISSIONS
} from "./permissions"

describe("permissions adapter", () => {
  it("delegates host and tabGroups permission checks to chrome.permissions.contains", async () => {
    const contains = vi.fn(async () => false)
    vi.stubGlobal("chrome", {
      permissions: { contains }
    })

    expect(await hasAllSitesHostPermission()).toBe(false)
    expect(contains).toHaveBeenCalledWith({
      origins: [...ALL_SITES_ORIGINS]
    })

    contains.mockResolvedValueOnce(true)
    expect(await hasTabGroupsPermission()).toBe(true)
    expect(contains).toHaveBeenCalledWith({
      permissions: [...TAB_GROUPS_PERMISSIONS]
    })
  })

  it("delegates host and tabGroups permission requests to chrome.permissions.request", async () => {
    const request = vi.fn(async () => true)
    vi.stubGlobal("chrome", {
      permissions: { request }
    })

    expect(await requestAllSitesHostPermission()).toBe(true)
    expect(request).toHaveBeenCalledWith({
      origins: [...ALL_SITES_ORIGINS]
    })

    request.mockResolvedValueOnce(false)
    expect(await requestTabGroupsPermission()).toBe(false)
    expect(request).toHaveBeenCalledWith({
      permissions: [...TAB_GROUPS_PERMISSIONS]
    })
  })

  it("falls back safely when chrome.permissions API is unavailable or throws", async () => {
    vi.stubGlobal("chrome", {})
    expect(await hasAllSitesHostPermission()).toBe(true)
    expect(await hasTabGroupsPermission()).toBe(true)
    expect(await requestAllSitesHostPermission()).toBe(false)
    expect(await requestTabGroupsPermission()).toBe(false)

    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {})
    const errSpy = vi.spyOn(console, "error").mockImplementation(() => {})
    vi.stubGlobal("chrome", {
      permissions: {
        contains: vi.fn(async () => {
          throw new Error("not implemented")
        }),
        request: vi.fn(async () => {
          throw new Error("not user gesture")
        })
      }
    })

    expect(await hasTabGroupsPermission()).toBe(true)
    expect(await requestTabGroupsPermission()).toBe(false)
    warnSpy.mockRestore()
    errSpy.mockRestore()
  })

  it("reads required, optional, and host permissions from runtime manifest", () => {
    vi.stubGlobal("chrome", {
      runtime: {
        getManifest: () => ({
          permissions: ["storage", "tabs"],
          optional_permissions: ["tabGroups"],
          host_permissions: ["http://*/*", "https://*/*"]
        })
      }
    })

    expect(getDeclaredManifestPermissions()).toEqual({
      required: ["storage", "tabs"],
      optional: ["tabGroups"],
      hosts: ["http://*/*", "https://*/*"]
    })

    vi.stubGlobal("chrome", {})
    expect(getDeclaredManifestPermissions()).toEqual({
      required: [],
      optional: [],
      hosts: []
    })
  })
})
