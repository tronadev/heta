import {
  createId,
  toIsoNow,
  type LocalizedMessage,
  type RedirectRule
} from "../../core"

const SOURCE_PATTERN_REGEX =
  /^[a-zA-Z0-9*]([a-zA-Z0-9*-]{0,61}[a-zA-Z0-9*])?(\.[a-zA-Z0-9*]([a-zA-Z0-9*-]{0,61}[a-zA-Z0-9*])?)*$/

export const validateRedirectRule = (
  fromUrl: string,
  toUrl: string,
  existingRules: RedirectRule[],
  editingId: string | null = null
): {
  valid: boolean
  fromUrl?: string
  toUrl?: string
  error?: string
  reason?: "duplicate" | "invalid"
} & LocalizedMessage => {
  const source = fromUrl.trim()
  let target = toUrl.trim()

  if (!source) {
    return {
      valid: false,
      error: "Source URL cannot be empty.",
      messageKey: "redirect.validation.emptySource",
      reason: "invalid"
    }
  }

  if (!target) {
    return {
      valid: false,
      error: "Target URL cannot be empty.",
      messageKey: "redirect.validation.emptyTarget",
      reason: "invalid"
    }
  }

  if (!target.startsWith("http://") && !target.startsWith("https://")) {
    const segments = target.split("/")[0].split(".").filter(Boolean)
    if (segments.length === 2) {
      target = `https://www.${target}`
    } else {
      target = `https://${target}`
    }
  } else {
    try {
      const parsed = new URL(target)
      const hostParts = parsed.hostname.split(".").filter(Boolean)
      if (hostParts.length === 2) {
        parsed.hostname = `www.${parsed.hostname}`
        target = parsed.toString()
      }
    } catch {
      // Will be caught by try/catch below
    }
  }

  const sourceParts = source.split(".")
  if (sourceParts.length < 2 || sourceParts.some((part) => !part)) {
    return {
      valid: false,
      error: "Source URL pattern must contain at least two segments.",
      messageKey: "redirect.validation.minSegments",
      reason: "invalid"
    }
  }

  if (!SOURCE_PATTERN_REGEX.test(source)) {
    return {
      valid: false,
      error: "Source URL pattern format is invalid.",
      messageKey: "redirect.validation.invalidSourceFormat",
      reason: "invalid"
    }
  }

  try {
    new URL(target)
  } catch {
    return {
      valid: false,
      error: "Target URL is invalid.",
      messageKey: "redirect.validation.invalidTargetUrl",
      reason: "invalid"
    }
  }

  const duplicate = existingRules.some(
    (rule) =>
      rule.fromUrl.toLowerCase() === source.toLowerCase() && rule.id !== editingId
  )

  if (duplicate) {
    return {
      valid: false,
      error: "Redirect rule already exists.",
      messageKey: "redirect.validation.duplicate",
      reason: "duplicate"
    }
  }

  return {
    valid: true,
    fromUrl: source,
    toUrl: target
  }
}

export const createRedirectRule = (
  fromUrl: string,
  toUrl: string,
  preservePath = false
): RedirectRule => ({
  id: createId(),
  fromUrl: fromUrl.trim(),
  toUrl: toUrl.trim(),
  ...(preservePath ? { preservePath: true } : {}),
  modifiedAt: toIsoNow()
})

export const parseBulkRedirectRules = (
  input: string
): Array<{ from: string; to: string }> =>
  input
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const parts = line.split(/\s+/)
      return {
        from: parts[0] ?? "",
        to: parts.slice(1).join(" ")
      }
    })

export const removeRedirectRulesByIds = (
  rules: RedirectRule[],
  ids: Iterable<string>
): { list: RedirectRule[]; removedCount: number } => {
  const idSet = new Set(ids)
  const list = rules.filter((rule) => !idSet.has(rule.id))
  return { list, removedCount: rules.length - list.length }
}

export const setRedirectRulesEnabledByIds = (
  rules: RedirectRule[],
  ids: Iterable<string>,
  enabled: boolean
): { list: RedirectRule[]; updatedCount: number } => {
  const idSet = new Set(ids)
  const now = toIsoNow()
  let updatedCount = 0

  const list = rules.map((rule) => {
    if (!idSet.has(rule.id)) return rule
    const isCurrentlyEnabled = rule.enabled !== false
    if (isCurrentlyEnabled === enabled) return rule
    updatedCount += 1
    return {
      ...rule,
      enabled,
      modifiedAt: now
    }
  })

  return { list, updatedCount }
}
