import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import BlockedPage from "../../app/blocked/BlockedPage"
import { applyInitialThemeFromCache } from "../../core/theme/theme"
import "../../styles/globals.css"

applyInitialThemeFromCache()

const container = document.getElementById("root")

if (container) {
  createRoot(container).render(
    <StrictMode>
      <BlockedPage />
    </StrictMode>
  )
}
