import type { SupportedLocale } from "./locales"

export type TranslationParams = Record<string, string | number>

export type PluralCategory = "zero" | "one" | "two" | "few" | "many" | "other"

export type PluralEntry = Partial<Record<PluralCategory, string>> & {
  other: string
}

export type TranslationDictionary = {
  [key: string]: string | TranslationDictionary
}

/**
 * Produces dot-delimited leaf key paths from a nested dictionary type.
 */
export type LeafPaths<T, Prefix extends string = ""> = {
  [K in Extract<keyof T, string>]: T[K] extends string
    ? `${Prefix}${K}`
    : T[K] extends Record<string, unknown>
      ? LeafPaths<T[K], `${Prefix}${K}.`>
      : never
}[Extract<keyof T, string>]

/**
 * Produces dot-delimited key paths for plural objects (objects containing an `other` string).
 */
export type PluralPaths<T, Prefix extends string = ""> = {
  [K in Extract<keyof T, string>]: T[K] extends { other: string }
    ? `${Prefix}${K}`
    : T[K] extends Record<string, unknown>
      ? PluralPaths<T[K], `${Prefix}${K}.`>
      : never
}[Extract<keyof T, string>]

export interface Translator {
  readonly locale: SupportedLocale
  t: (key: string, params?: TranslationParams) => string
  tPlural: (
    baseKey: string,
    count: number,
    params?: TranslationParams
  ) => string
}

/**
 * Optional localization descriptor returned alongside English fallback `message`
 * by domain services so core services stay decoupled from React/UI i18n runtimes.
 */
export interface LocalizedMessage {
  messageKey?: string
  messageParams?: TranslationParams
}

export interface LocalizableResult extends LocalizedMessage {
  message?: string
  error?: string | null
}

/**
 * Error subclass carrying an optional localization descriptor while keeping
 * its English `message` intact for logs, tests, and non-UI callers.
 */
export class LocalizedError extends Error implements LocalizedMessage {
  readonly messageKey?: string
  readonly messageParams?: TranslationParams

  constructor(
    message: string,
    messageKey?: string,
    messageParams?: TranslationParams
  ) {
    super(message)
    this.name = "LocalizedError"
    this.messageKey = messageKey
    this.messageParams = messageParams
  }
}

export const resolveLocalizedMessage = (
  result: LocalizableResult,
  t: Translator["t"],
  fallback = ""
): string => {
  if (result.messageKey) {
    const translated = t(result.messageKey, result.messageParams)
    if (translated && translated !== result.messageKey) {
      return translated
    }
  }
  return result.message ?? result.error ?? fallback
}
