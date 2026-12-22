import type { ParsedUrlParts, QueryParam, UrlBuildResult } from "./types"

const SCHEME_REGEX = /^[a-z][a-z0-9+.-]*$/
const PORT_REGEX = /^\d+$/

export const BLOCKED_SCHEMES = new Set(["javascript", "vbscript", "data"])
export const HOSTLESS_SCHEMES = new Set(["file", "about", "mailto"])

/**
 * Normalizes a raw scheme input (e.g. " HTTPS:// " -> "https").
 */
export const normalizeScheme = (raw: string): string =>
  raw
    .trim()
    .toLowerCase()
    .replace(/:\/\/.*$/, "")
    .replace(/:+$/, "")

/**
 * Normalizes a raw port input (e.g. " :8080 " -> "8080").
 */
export const normalizePort = (raw: string): string =>
  raw.trim().replace(/^:+/, "")

export const isBlockedScheme = (scheme: string): boolean =>
  BLOCKED_SCHEMES.has(normalizeScheme(scheme))

export const isHttpScheme = (scheme: string): boolean => {
  const normalized = normalizeScheme(scheme)
  return normalized === "http" || normalized === "https"
}

/**
 * Safely parses a URL string using the native URL constructor.
 */
export const parseUrlSafe = (urlString: string): URL | null => {
  const trimmed = urlString.trim()
  if (!trimmed) return null
  try {
    return new URL(trimmed)
  } catch {
    return null
  }
}

/**
 * Parses a raw URL string into decomposed, editable components.
 */
export const parseUrlParts = (urlString: string): ParsedUrlParts | null => {
  const u = parseUrlSafe(urlString)
  if (!u) return null

  const queryParams: QueryParam[] = []
  u.searchParams.forEach((value, key) => {
    queryParams.push({ key, value })
  })

  const parts: ParsedUrlParts = {
    scheme: u.protocol.replace(":", ""),
    host: u.hostname || "",
    port: u.port || "",
    path: u.pathname || "",
    queryParams,
    fragment: u.hash ? u.hash.replace(/^#/, "") : ""
  }

  if (u.username) parts.username = u.username
  if (u.password) parts.password = u.password

  return parts
}

/**
 * Validates and reconstructs a URL from decomposed parts, returning
 * structured error metadata for field-level feedback.
 */
export const buildUrlResultFromParts = ({
  scheme,
  host,
  port,
  path,
  queryParams,
  fragment,
  username,
  password
}: ParsedUrlParts): UrlBuildResult => {
  const normalizedScheme = normalizeScheme(scheme || "https")

  if (!normalizedScheme || !SCHEME_REGEX.test(normalizedScheme)) {
    return {
      url: "",
      error: "Scheme must start with a letter and use valid URL characters.",
      messageKey: "urlEditor.validation.invalidScheme",
      invalidField: "scheme"
    }
  }

  if (BLOCKED_SCHEMES.has(normalizedScheme)) {
    return {
      url: "",
      error: `Scheme "${normalizedScheme}:" is blocked for security reasons.`,
      messageKey: "urlEditor.validation.blockedScheme",
      messageParams: { scheme: normalizedScheme },
      invalidField: "scheme"
    }
  }

  const trimmedHost = host.trim()
  const isHostless = HOSTLESS_SCHEMES.has(normalizedScheme)

  if (!isHostless && !trimmedHost) {
    return {
      url: "",
      error: "Host is required.",
      messageKey: "urlEditor.validation.hostRequired",
      invalidField: "host"
    }
  }

  if (
    trimmedHost &&
    (/[\s/?#]/.test(trimmedHost) || trimmedHost.includes("://"))
  ) {
    return {
      url: "",
      error: "Host must not contain spaces, slashes, or a scheme prefix.",
      messageKey: "urlEditor.validation.invalidHostChars",
      invalidField: "host"
    }
  }

  const normalizedPort = normalizePort(port)
  if (normalizedPort) {
    if (isHostless) {
      return {
        url: "",
        error: `Port is not supported for "${normalizedScheme}:" URLs.`,
        messageKey: "urlEditor.validation.portNotSupported",
        messageParams: { scheme: normalizedScheme },
        invalidField: "port"
      }
    }
    const numericPort = Number(normalizedPort)
    if (
      !PORT_REGEX.test(normalizedPort) ||
      !Number.isInteger(numericPort) ||
      numericPort < 1 ||
      numericPort > 65535
    ) {
      return {
        url: "",
        error: "Port must be a number between 1 and 65535.",
        messageKey: "urlEditor.validation.invalidPortRange",
        invalidField: "port"
      }
    }
  }

  let u: URL
  try {
    if (normalizedScheme === "about" || normalizedScheme === "mailto") {
      const opaquePath = (path || "").replace(/^\/+/, "")
      u = new URL(`${normalizedScheme}:${opaquePath}`)
    } else if (isHostless && !trimmedHost) {
      u = new URL("file:///")
    } else {
      const formattedHost =
        trimmedHost.includes(":") && !trimmedHost.startsWith("[")
          ? `[${trimmedHost}]`
          : trimmedHost
      const base = `${normalizedScheme}://${formattedHost}${
        normalizedPort ? `:${normalizedPort}` : ""
      }`
      u = new URL(base)
    }
  } catch {
    return {
      url: "",
      error: "Invalid host or URL syntax.",
      messageKey: "urlEditor.validation.invalidSyntax",
      invalidField: "host"
    }
  }

  if (username) u.username = username
  if (password) u.password = password

  if (
    normalizedScheme !== "about" &&
    normalizedScheme !== "mailto" &&
    path
  ) {
    u.pathname = path.startsWith("/") ? path : `/${path}`
  }

  u.search = ""
  for (const { key, value } of queryParams || []) {
    const trimmedKey = key.trim()
    if (trimmedKey) {
      u.searchParams.append(trimmedKey, value ?? "")
    }
  }

  if (fragment) {
    u.hash = fragment.startsWith("#") ? fragment : `#${fragment}`
  }

  return {
    url: u.toString(),
    error: null,
    invalidField: null
  }
}

/**
 * Convenience helper returning only the built URL string (or "" when invalid).
 */
export const buildUrlFromParts = (parts: ParsedUrlParts): string =>
  buildUrlResultFromParts(parts).url
