import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import { PopupApp } from "../../app/popup/PopupApp"
import { applyInitialThemeFromCache } from "../../core/theme/theme"
import "../../styles/globals.css"

applyInitialThemeFromCache()

const container = document.getElementById("root")

if (container) {
  createRoot(container).render(
    <StrictMode>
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
    </StrictMode>
  )
}
