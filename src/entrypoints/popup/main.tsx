import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import { PopupApp } from "../../app/popup/PopupApp"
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
        <div
          id="heta-popup-root"
          style={{
            width: "520px",
            minWidth: "520px",
            maxWidth: "520px",
            height: "590px",
            minHeight: "590px",
            maxHeight: "590px",
            overflow: "hidden"
          }}>
          <PopupApp />
        </div>
      </I18nProvider>
    </StrictMode>
  )
}

void mount()
