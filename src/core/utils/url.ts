/**
 * Utility functions for URL parsing, validation, and normalization
 */

/**
 * Strict validator to check if text is genuinely a URL (and not normal sentence/words)
 */
export const isUrlText = (str?: string | null): boolean => {
  if (!str) return false
  const trimmed = str.trim()

  // A URL cannot contain spaces, newlines, or be too short
  if (!trimmed || trimmed.length < 3 || /\s/.test(trimmed)) {
    return false
  }

  // If explicit protocol (http:// or https://)
  if (/^https?:\/\/[^\s/$.?#].[^\s]*$/i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed)
      return Boolean(parsed.hostname && parsed.hostname.length > 0)
    } catch {
      return false
    }
  }

  // If domain without protocol, e.g. example.com, sub.domain.org/path, localhost:3000
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(:\d+)?(\/.*)?$/i.test(trimmed)) {
    try {
      const parsed = new URL(`https://${trimmed}`)
      return Boolean(parsed.hostname && parsed.hostname.includes("."))
    } catch {
      return false
    }
  }

  return false
}

/**
 * Normalizes a URL string by trimming and adding https:// if protocol is omitted
 */
export const normalizeUrl = (str?: string | null): string => {
  if (!str) return ""
  const trimmed = str.trim()
  if (!trimmed) return ""
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`
  }
  return trimmed
}

/**
 * Checks if two URL strings are substantially different (ignoring trivial formatting differences)
 */
export const isDifferentUrl = (
  urlA?: string | null,
  urlB?: string | null
): boolean => {
  const normA = normalizeUrl(urlA).replace(/\/+$/, "").toLowerCase()
  const normB = normalizeUrl(urlB).replace(/\/+$/, "").toLowerCase()
  if (!normA || !normB) return true
  return normA !== normB
}

import { CONTEXT_MENU_URL_DEBUG_MAX_LENGTH } from "../constants/app"

/**
 * Formats URL info string for debug menu display truncated to max characters
 */
export const formatDebugMenuTitle = (
  prefix: string,
  url?: string | null,
  maxLen: number = CONTEXT_MENU_URL_DEBUG_MAX_LENGTH
): string => {
  const trimmed = url?.trim() || ""
  if (!trimmed) {
    return `${prefix}: (none)`
  }
  if (trimmed.length <= maxLen) {
    return `${prefix}: ${trimmed}`
  }
  return `${prefix}: ${trimmed.slice(0, maxLen - 3)}...`
}
