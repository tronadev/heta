import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import BlockedPage from "../../app/blocked/BlockedPage"
import "../../styles/globals.css"

const container = document.getElementById("root")

if (container) {
  createRoot(container).render(
    <StrictMode>
      <BlockedPage />
    </StrictMode>
  )
}
