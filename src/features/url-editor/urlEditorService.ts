import {
  getActiveTab,
  getUrlEditorPinned,
  saveUrlEditorPinned,
  updateActiveTabUrl
} from "../../core"
import type { ParsedUrlParts, QueryParam } from "./types"

/**
 * Safely parses a URL string using browser native URL object.
 */
export const parseUrlSafe = (urlString: string): URL | null => {
  try {
    return new URL(urlString)
  } catch {
    return null
  }
}

/**
 * Parses a raw URL string into individual components for editing.
 */
export const parseUrlParts = (urlString: string): ParsedUrlParts | null => {
  const u = parseUrlSafe(urlString)
  if (!u) return null

  const queryParams: QueryParam[] = []
  u.searchParams.forEach((value, key) => {
    queryParams.push({ key, value })
  })

  return {
    scheme: u.protocol.replace(":", ""),
    host: u.hostname || "",
    port: u.port || "",
    path: u.pathname || "",
    queryParams,
    fragment: u.hash ? u.hash.replace(/^#/, "") : ""
  }
}

/**
 * Reconstructs a full URL string from decomposed parts.
 */
export const buildUrlFromParts = ({
  scheme,
  host,
  port,
  path,
  queryParams,
  fragment
}: ParsedUrlParts): string => {
  if (!host || host.trim() === "") return ""
  const normalizedScheme = (scheme || "https").replace(":", "")
  const base = `${normalizedScheme}://${host.trim()}${
    port ? `:${String(port).trim()}` : ""
  }`

  let u: URL
  try {
    u = new URL(base)
  } catch {
    return ""
  }

  const normalizedPath = path?.startsWith("/") ? path : `/${path || ""}`
  u.pathname = normalizedPath
  u.search = ""
  ;(queryParams || []).forEach(({ key, value }) => {
    if (key.trim()) {
      u.searchParams.append(key.trim(), value ?? "")
    }
  })

  if (fragment) {
    u.hash = fragment.startsWith("#") ? fragment : `#${fragment}`
  }

  return u.toString()
}

/**
 * Loads the active tab's current URL.
 */
export const loadActiveTabUrl = async (): Promise<string> => {
  const tab = await getActiveTab()
  return tab?.url ?? ""
}

/**
 * Updates the active tab navigation with a new URL.
 */
export const applyUrlToActiveTab = async (url: string): Promise<boolean> => {
  if (!url || !url.trim()) return false
  return updateActiveTabUrl(url.trim())
}

/**
 * Loads the pinned state for the preview panel from storage.
 */
export const loadPinnedState = async (): Promise<boolean> => {
  return getUrlEditorPinned()
}

/**
 * Saves the pinned state for the preview panel to storage.
 */
export const savePinnedState = async (pinned: boolean): Promise<boolean> => {
  return saveUrlEditorPinned(pinned)
}
