import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import ImportProfilesPage from "../../app/import-profiles/ImportProfilesPage"
import { I18nProvider, initI18nForUi } from "../../core/i18n/react"
import { applyInitialThemeFromCache } from "../../core/theme/theme"
import "../../styles/globals.css"

applyInitialThemeFromCache()

const container = document.getElementById("root")

const mount = async () => {
  if (!container) return
  const { preference, locale } = await initI18nForUi()

  createRoot(container).render(
    <StrictMode>
      <I18nProvider initialLocale={locale} initialPreference={preference}>
        <ImportProfilesPage />
      </I18nProvider>
    </StrictMode>
  )
}

void mount()
