import type { LocalizedMessage, TabSummary } from "../../core"

export const FORMAT_PARAMETERS = {
  ID: "<id>",
  ID_PADDED: "<idp>",
  URL: "<url>",
  URL_ORIGIN: "<urlo>",
  URL_PATH: "<urlp>",
  NAME: "<name>"
} as const

const padIndex = (index: number, length = 2): string =>
  index.toString().padStart(length, "0")

const extractOrigin = (url: string): string => {
  try {
    return new URL(url).origin
  } catch {
    return url
  }
}

const extractPath = (url: string): string => {
  try {
    const parsed = new URL(url)
    const port = parsed.port
    const protocol = parsed.protocol
    const defaultPort =
      (protocol === "http:" && port === "80") ||
      (protocol === "https:" && port === "443")

    const host = defaultPort || !port ? parsed.hostname : `${parsed.hostname}:${port}`
    return `${protocol}//${host}${parsed.pathname}`
  } catch {
    return url
  }
}

export const processFormat = (template: string, tabs: TabSummary[]): string[] =>
  tabs.map((tab, index) => {
    return template
      .replace(/<id>/g, String(index + 1))
      .replace(/<idp>/g, padIndex(index + 1))
      .replace(/<url>/g, tab.url)
      .replace(/<urlo>/g, extractOrigin(tab.url))
      .replace(/<urlp>/g, extractPath(tab.url))
      .replace(/<name>/g, tab.title || "Untitled")
  })

export const validateTemplate = (
  template: string
): { valid: boolean; error?: string } & LocalizedMessage => {
  if (!template.trim()) {
    return {
      valid: false,
      error: "Template must not be empty.",
      messageKey: "extractor.validation.empty"
    }
  }

  const validParams = Object.values(FORMAT_PARAMETERS)
  const found = template.match(/<[^>]+>/g) ?? []
  const invalid = found.filter((item) => !validParams.includes(item as (typeof validParams)[number]))

  if (invalid.length > 0) {
    const params = invalid.join(", ")
    return {
      valid: false,
      error: `Unsupported parameters: ${params}`,
      messageKey: "extractor.validation.unsupportedParams",
      messageParams: { params }
    }
  }

  return { valid: true }
}
