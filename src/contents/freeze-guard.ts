import type { PlasmoCSConfig } from "plasmo"

export const config: PlasmoCSConfig = {
  matches: ["http://*/*", "https://*/*"],
  all_frames: false,
  run_at: "document_start"
}

let lastUserInteraction = 0

const recordUserGesture = (event: Event) => {
  if (event.isTrusted) {
    lastUserInteraction = Date.now()
    try {
      if (chrome.runtime?.id) {
        chrome.runtime.sendMessage({
          type: "HETA_USER_GESTURE",
          timestamp: lastUserInteraction
        }).catch(() => {
          // Ignore if extension reloaded or background not ready
        })
      }
    } catch {
      // Ignore context invalidated
    }
  }
}

// Track trusted user interactions
window.addEventListener("click", recordUserGesture, { capture: true, passive: true })
window.addEventListener("auxclick", recordUserGesture, { capture: true, passive: true })
window.addEventListener("keydown", recordUserGesture, { capture: true, passive: true })
window.addEventListener("submit", recordUserGesture, { capture: true, passive: true })
window.addEventListener("pointerdown", recordUserGesture, { capture: true, passive: true })

// Respond to background inquiry if needed
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "HETA_CHECK_GESTURE") {
    const isRecent = Date.now() - lastUserInteraction < 2500
    sendResponse({ hasRecentGesture: isRecent, lastInteraction: lastUserInteraction })
    return true
  }
})
