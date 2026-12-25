import type { SupportedLocale } from "../../core/i18n/locales"
import type { TranslationDictionary } from "../../core/i18n/types"
import { deContextMenu } from "../de/contextMenu"
import { enContextMenu } from "../en/contextMenu"
import { esContextMenu } from "../es/contextMenu"
import { frContextMenu } from "../fr/contextMenu"
import { jaContextMenu } from "../ja/contextMenu"
import { koContextMenu } from "../ko/contextMenu"
import { ruContextMenu } from "../ru/contextMenu"
import { viContextMenu } from "../vi/contextMenu"
import { zhCNContextMenu } from "../zh-CN/contextMenu"
import { zhTWContextMenu } from "../zh-TW/contextMenu"

/**
 * Minimal background-only dictionary slice (context menus only) to keep
 * background.js well under the 100 KB bundle budget.
 */
export const BACKGROUND_DICTIONARIES: Partial<
  Record<SupportedLocale, TranslationDictionary>
> = {
  en: { contextMenu: enContextMenu as unknown as TranslationDictionary },
  vi: { contextMenu: viContextMenu as unknown as TranslationDictionary },
  ja: { contextMenu: jaContextMenu as unknown as TranslationDictionary },
  ko: { contextMenu: koContextMenu as unknown as TranslationDictionary },
  "zh-CN": { contextMenu: zhCNContextMenu as unknown as TranslationDictionary },
  "zh-TW": { contextMenu: zhTWContextMenu as unknown as TranslationDictionary },
  ru: { contextMenu: ruContextMenu as unknown as TranslationDictionary },
  fr: { contextMenu: frContextMenu as unknown as TranslationDictionary },
  de: { contextMenu: deContextMenu as unknown as TranslationDictionary },
  es: { contextMenu: esContextMenu as unknown as TranslationDictionary }
}
