import { describe, expect, it } from "vitest"

import {
  buildUrlFromParts,
  buildUrlResultFromParts,
  isBlockedScheme,
  normalizePort,
  normalizeScheme,
  parseUrlParts,
  parseUrlSafe
} from "./urlEditorDomain"

describe("urlEditorDomain", () => {
  it("normalizes scheme and port inputs", () => {
    expect(normalizeScheme(" HTTPS:// ")).toBe("https")
    expect(normalizeScheme("HTTP:")).toBe("http")
    expect(normalizePort(" :8080 ")).toBe("8080")
    expect(normalizePort("443")).toBe("443")
  })

  it("identifies blocked dangerous schemes", () => {
    expect(isBlockedScheme("javascript")).toBe(true)
    expect(isBlockedScheme("JAVASCRIPT:")).toBe(true)
    expect(isBlockedScheme("data")).toBe(true)
    expect(isBlockedScheme("vbscript")).toBe(true)
    expect(isBlockedScheme("https")).toBe(false)
  })

  it("safely parses valid and invalid URLs", () => {
    expect(parseUrlSafe("https://example.com/test")).not.toBeNull()
    expect(parseUrlSafe("   ")).toBeNull()
    expect(parseUrlSafe("not-a-valid-url")).toBeNull()
  })

  it("decomposes a full URL including credentials", () => {
    const raw =
      "https://user:secret@example.com:8080/api/v1/users?role=admin&active=true#section"
    const parts = parseUrlParts(raw)

    expect(parts).toEqual({
      scheme: "https",
      host: "example.com",
      port: "8080",
      path: "/api/v1/users",
      queryParams: [
        { key: "role", value: "admin" },
        { key: "active", value: "true" }
      ],
      fragment: "section",
      username: "user",
      password: "secret"
    })
  })

  it("returns null when parsing parts of an invalid URL", () => {
    expect(parseUrlParts("invalid-url")).toBeNull()
  })

  it("reconstructs URL from parsed parts accurately", () => {
    const built = buildUrlFromParts({
      scheme: "http",
      host: "localhost",
      port: "3000",
      path: "dashboard",
      queryParams: [
        { key: "tab", value: "overview" },
        { key: "dark", value: "1" },
        { key: "   ", value: "ignored" }
      ],
      fragment: "stats"
    })

    expect(built).toBe(
      "http://localhost:3000/dashboard?tab=overview&dark=1#stats"
    )
  })

  it("preserves credentials when rebuilding URL", () => {
    const built = buildUrlFromParts({
      scheme: "https",
      host: "example.com",
      port: "",
      path: "/private",
      queryParams: [],
      fragment: "",
      username: "alice",
      password: "pw"
    })

    expect(built).toBe("https://alice:pw@example.com/private")
  })

  it("supports hostless schemes like file:// and about:", () => {
    expect(
      buildUrlFromParts({
        scheme: "file",
        host: "",
        port: "",
        path: "/tmp/index.html",
        queryParams: [],
        fragment: ""
      })
    ).toBe("file:///tmp/index.html")

    expect(
      buildUrlFromParts({
        scheme: "about",
        host: "",
        port: "",
        path: "blank",
        queryParams: [],
        fragment: ""
      })
    ).toBe("about:blank")
  })

  it("handles IPv6 hosts", () => {
    expect(
      buildUrlFromParts({
        scheme: "http",
        host: "::1",
        port: "5173",
        path: "/",
        queryParams: [],
        fragment: ""
      })
    ).toBe("http://[::1]:5173/")
  })

  it("blocks dangerous schemes with structured field error", () => {
    const result = buildUrlResultFromParts({
      scheme: "javascript",
      host: "alert(1)",
      port: "",
      path: "",
      queryParams: [],
      fragment: ""
    })

    expect(result.url).toBe("")
    expect(result.invalidField).toBe("scheme")
    expect(result.error).toContain("blocked")
  })

  it("returns field-specific errors for missing host, invalid host, and invalid port", () => {
    const missingHost = buildUrlResultFromParts({
      scheme: "https",
      host: "  ",
      port: "",
      path: "/",
      queryParams: [],
      fragment: ""
    })
    expect(missingHost.invalidField).toBe("host")

    const hostWithSlash = buildUrlResultFromParts({
      scheme: "https",
      host: "https://example.com/path",
      port: "",
      path: "",
      queryParams: [],
      fragment: ""
    })
    expect(hostWithSlash.invalidField).toBe("host")

    const invalidPort = buildUrlResultFromParts({
      scheme: "https",
      host: "example.com",
      port: "99999",
      path: "/",
      queryParams: [],
      fragment: ""
    })
    expect(invalidPort.invalidField).toBe("port")

    const alphaPort = buildUrlResultFromParts({
      scheme: "https",
      host: "example.com",
      port: "abc",
      path: "/",
      queryParams: [],
      fragment: ""
    })
    expect(alphaPort.invalidField).toBe("port")
  })
})
