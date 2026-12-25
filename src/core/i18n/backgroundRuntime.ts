import { BACKGROUND_DICTIONARIES } from "../../locales/background"
import { createI18nEngine, type I18nEngine } from "./engine"
import { DEFAULT_LOCALE } from "./locales"
import { resolveStoredEffectiveLocale } from "./preference"
import type { Translator } from "./types"

let bgEngineInstance: I18nEngine | null = null

const getBgEngine = (): I18nEngine => {
  if (!bgEngineInstance) {
    bgEngineInstance = createI18nEngine({
      initialLocale: DEFAULT_LOCALE,
      fallbackLocale: DEFAULT_LOCALE,
      dictionaries: BACKGROUND_DICTIONARIES
    })
  }
  return bgEngineInstance
}

/**
 * Returns a translator configured for the user's current effective locale
 * using only the lightweight background dictionary slice (context menus).
 */
export const getBackgroundTranslator = async (): Promise<Translator> => {
  const engine = getBgEngine()
  const { locale } = await resolveStoredEffectiveLocale()
  engine.setLocale(engine.hasLocale(locale) ? locale : DEFAULT_LOCALE)
  return engine
}
