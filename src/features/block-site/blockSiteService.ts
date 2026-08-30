import { createId, toIsoNow, type BlockedDomain } from "../../core"

const DOMAIN_REGEX =
  /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/

export const validateDomain = (
  domain: string,
  blockedDomains: BlockedDomain[],
  editingId: string | null = null
): { valid: boolean; domain?: string; error?: string } => {
  const trimmed = domain.trim()

  if (!trimmed) {
    return { valid: false, error: "Domain cannot be empty." }
  }

  const parts = trimmed.split(".")
  if (parts.length < 2 || parts.some((item) => item.trim().length === 0)) {
    return {
      valid: false,
      error: "Domain must have at least two segments (example.com)."
    }
  }

  if (!DOMAIN_REGEX.test(trimmed)) {
    return { valid: false, error: "Domain format is invalid." }
  }

  const exists = blockedDomains.some(
    (entry) =>
      entry.domain.toLowerCase() === trimmed.toLowerCase() && entry.id !== editingId
  )

  if (exists) {
    return { valid: false, error: "Domain already exists." }
  }

  return { valid: true, domain: trimmed }
}

export const createBlockedDomain = (domain: string): BlockedDomain => ({
  id: createId(),
  domain: domain.trim(),
  modifiedAt: toIsoNow()
})

export const parseBulkDomains = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
