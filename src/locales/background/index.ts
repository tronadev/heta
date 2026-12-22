import type { SupportedLocale } from "../../core/i18n/locales"
import type { TranslationDictionary } from "../../core/i18n/types"
import { enContextMenu } from "../en/contextMenu"
import { viContextMenu } from "../vi/contextMenu"

/**
 * Minimal background-only dictionary slice (context menus only) to keep
 * background.js well under the 100 KB bundle budget.
 */
export const BACKGROUND_DICTIONARIES: Partial<
  Record<SupportedLocale, TranslationDictionary>
> = {
  en: { contextMenu: enContextMenu as unknown as TranslationDictionary },
  vi: { contextMenu: viContextMenu as unknown as TranslationDictionary }
}
