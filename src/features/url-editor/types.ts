import type { LocalizedMessage } from "../../core/i18n/types"

export interface QueryParam {
  key: string
  value: string
}

export interface QueryParamRow extends QueryParam {
  id: string
}

export interface ParsedUrlParts {
  scheme: string
  host: string
  port: string
  path: string
  queryParams: QueryParam[]
  fragment: string
  username?: string
  password?: string
}

export type UrlValidationField = "currentUrl" | "scheme" | "host" | "port" | null

export interface UrlBuildResult extends LocalizedMessage {
  url: string
  error: string | null
  invalidField: UrlValidationField
}

export interface UrlEditorOperationResult extends LocalizedMessage {
  success: boolean
  message: string
  updatedFreeze?: boolean
}

export interface CleanUrlResult {
  canClean: boolean
  cleanedParts: ParsedUrlParts
  removedParamCount: number
  removedParamNames: string[]
  removedParamIndices: number[]
  pathCleaned: boolean
  unwrappedFrom: string | null
  matchedRuleLabels: string[]
}
