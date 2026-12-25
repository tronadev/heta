import { describe, expect, it } from "vitest"

import { createDefaultCurrentState } from "../../core"
import {
  createProfile,
  parseImportedProfilesJson,
  sanitizeProfileData,
  sortProfiles,
  validateProfileName
} from "./profileDomain"
import {
  getIncludedProfileScopes,
  mergeProfileIntoCurrentState
} from "./profileScopes"

describe("profileDomain", () => {
  it("validates profile name length and case-insensitive uniqueness", () => {
    const existing = [
      createProfile("Work", "Work profile", createDefaultCurrentState())
    ]

    expect(validateProfileName("", existing).valid).toBe(false)
    expect(validateProfileName("W", existing).valid).toBe(false)
    expect(validateProfileName("work", existing).valid).toBe(false)
    expect(validateProfileName("work", existing, existing[0]?.id).valid).toBe(
      true
    )
    expect(validateProfileName("Personal", existing).valid).toBe(true)
  })

  it("sorts active profile first and guards against invalid modifiedAt timestamps", () => {
    const p1 = {
      ...createProfile("Old", "", { exportFormat: "<url>" }),
      id: "p1",
      modifiedAt: "2026-01-01T00:00:00.000Z"
    }
    const p2 = {
      ...createProfile("InvalidDate", "", { exportFormat: "<url>" }),
      id: "p2",
      modifiedAt: "not-a-date"
    }
    const p3 = {
      ...createProfile("New", "", { exportFormat: "<url>" }),
      id: "p3",
      modifiedAt: "2026-06-01T00:00:00.000Z"
    }

    const sorted = sortProfiles([p1, p2, p3], "p1")
    expect(sorted.map((p) => p.id)).toEqual(["p1", "p3", "p2"])
  })

  it("sanitizes profile data, preserves intentional empty arrays, normalizes instances, and migrates legacy instanceAppendMode", () => {
    expect(sanitizeProfileData(null)).toBeNull()
    expect(sanitizeProfileData([])).toBeNull()
    expect(sanitizeProfileData({})).toBeNull()
    expect(sanitizeProfileData({ foo: "bar" })).toBeNull()

    const sanitized = sanitizeProfileData({
      blockedDomains: [],
      redirectRules: [
        { fromUrl: "a.com", toUrl: "https://b.com", preservePath: true },
        { fromUrl: "missing-target.com" }
      ],
      instances: [
        {
          name: "Dev",
          tabs: [{ title: "Docs", url: "https://docs.example.com" }]
        }
      ],
      instanceAppendMode: false,
      extraUnknownKey: "ignored"
    })

    expect(sanitized).not.toBeNull()
    expect(sanitized?.blockedDomains).toEqual([])
    expect(sanitized?.redirectRules).toHaveLength(1)
    expect(sanitized?.redirectRules?.[0]).toMatchObject({
      fromUrl: "a.com",
      toUrl: "https://b.com",
      preservePath: true
    })
    expect(sanitized?.instances).toHaveLength(1)
    expect(sanitized?.instances?.[0]?.name).toBe("Dev")
    expect(sanitized?.instanceOpenMode).toBe("replace")
    expect("extraUnknownKey" in (sanitized ?? {})).toBe(false)

    const scopes = getIncludedProfileScopes(sanitized!)
    expect(scopes.map((s) => s.id)).toEqual([
      "blockSite",
      "redirect",
      "instances"
    ])
    expect(
      scopes.find((s) => s.id === "blockSite")?.formatSummary(sanitized!)
    ).toContain("empty")
  })

  it("rejects empty or invalid JSON payloads in parseImportedProfilesJson", () => {
    expect(() => parseImportedProfilesJson("{broken json")).toThrow()
    expect(() => parseImportedProfilesJson("[]")).toThrow(
      /No valid profiles found/i
    )
    expect(() => parseImportedProfilesJson("{}")).toThrow(
      /No valid profiles found/i
    )
    expect(() =>
      parseImportedProfilesJson(JSON.stringify([{ name: "NoData" }, 123, null]))
    ).toThrow(/No valid profiles found/i)

    const valid = parseImportedProfilesJson(
      JSON.stringify([
        { name: "Valid", data: { exportFormat: "<title> - <url>" } },
        { name: "SkippedNoData" }
      ])
    )
    expect(valid).toHaveLength(1)
    expect(valid[0]?.name).toBe("Valid")
  })

  it("imports v1.1.0 profile JSON with wrapped instances object and MUI icon names", () => {
    const legacyExport = [
      {
        id: "legacy-1",
        name: "Work v1.1",
        description: "Exported from v1.1.0",
        modifiedAt: "2026-01-10T00:00:00.000Z",
        data: {
          exportFormat: "<url>",
          instances: {
            appendMode: true,
            value: [
              {
                id: "inst-1",
                name: "Dev Workspace",
                color: "#42A5F5",
                icon: "WorkspacesIcon",
                tabs: [
                  {
                    url: "https://developer.mozilla.org",
                    title: "MDN",
                    groupId: null
                  }
                ]
              }
            ]
          }
        }
      }
    ]

    const imported = parseImportedProfilesJson(JSON.stringify(legacyExport))
    expect(imported).toHaveLength(1)
    expect(imported[0]?.data.instanceOpenMode).toBe("append")
    expect(imported[0]?.data.instances).toHaveLength(1)
    expect(imported[0]?.data.instances?.[0]).toMatchObject({
      id: "inst-1",
      name: "Dev Workspace",
      color: "#0ea5e9",
      icon: "grid"
    })
  })

  it("selectively merges profile data into current state without leaking instance keys", () => {
    const base = createDefaultCurrentState()
    base.exportFormat = "<title>"
    base.batchUrl.urlPattern = "https://example.com/{id}"

    const merged = mergeProfileIntoCurrentState(base, {
      blockedDomains: [
        { id: "b1", domain: "ads.example.com", modifiedAt: "2026-01-01" }
      ],
      instances: [
        {
          id: "i1",
          name: "Saved",
          color: "#0f766e",
          icon: "grid",
          tabs: [],
          createdAt: "2026-01-01",
          modifiedAt: "2026-01-01",
          lastSavedAt: null,
          lastOpenedAt: null
        }
      ],
      instanceOpenMode: "new-window"
    })

    expect(merged.exportFormat).toBe("<title>")
    expect(merged.batchUrl.urlPattern).toBe("https://example.com/{id}")
    expect(merged.blockedDomains).toHaveLength(1)
    expect("instances" in merged).toBe(false)
    expect("instanceOpenMode" in merged).toBe(false)
  })
})
