export default defineContentScript({
  matches: ["http://*/*", "https://*/*"],
  allFrames: true,
  runAt: "document_start",
  main() {
    interface FreezeState {
      mode: "freeze" | "anti-redirect" | null
      lockedUrl: string
    }

    let currentFreezeState: FreezeState = {
      mode: null,
      lockedUrl: ""
    }

    let lastUserInteraction = 0

    // Remove any <meta http-equiv="refresh"> elements without executing inline scripts
    const neutralizeMetaRefresh = () => {
      if (!currentFreezeState.mode) return

      try {
        const metaRefreshList = document.querySelectorAll(
          'meta[http-equiv="refresh" i]'
        )
        metaRefreshList.forEach((el) => {
          console.warn("[Heta Freeze] Neutralized meta refresh tag")
          el.remove()
        })
      } catch {
        // Ignore DOM errors
      }
    }

    // Track trusted user interactions
    const recordUserGesture = (event: Event) => {
      if (!event.isTrusted) return

      lastUserInteraction = Date.now()
      if (currentFreezeState.mode !== "anti-redirect") return

      try {
        if (chrome.runtime?.id) {
          chrome.runtime
            .sendMessage({
              type: "HETA_USER_GESTURE",
              timestamp: lastUserInteraction
            })
            .catch(() => {})
        }
      } catch {
        // Ignore context invalidated
      }
    }

    // Intercept link clicks in Freeze Mode or synthetic clicks in Anti-Redirect mode
    const handleLinkClick = (event: MouseEvent) => {
      if (!currentFreezeState.mode) return

      if (currentFreezeState.mode === "freeze") {
        console.warn("[Heta Freeze] Blocked link click on frozen tab")
        event.preventDefault()
        event.stopPropagation()
        return
      }

      if (currentFreezeState.mode === "anti-redirect") {
        if (!event.isTrusted) {
          console.warn("[Heta Anti-Redirect] Blocked synthetic link click")
          event.preventDefault()
          event.stopPropagation()
          return
        }
      }
    }

    // Intercept beforeunload when in freeze mode or unprompted anti-redirect
    window.addEventListener("beforeunload", (e) => {
      if (!currentFreezeState.mode) return

      if (currentFreezeState.mode === "freeze") {
        e.preventDefault()
        return (e.returnValue = "")
      }

      if (
        currentFreezeState.mode === "anti-redirect" &&
        Date.now() - lastUserInteraction > 2500
      ) {
        e.preventDefault()
        return (e.returnValue = "")
      }
    })

    // Track context menu targets (anchor text, link URL, selected text) for smart context menu actions
    const handleContextMenu = (event: MouseEvent) => {
      try {
        const target = event.target as HTMLElement | null
        const anchor = target?.closest("a")
        const anchorText =
          anchor?.innerText?.trim() || anchor?.textContent?.trim() || ""
        const linkUrl = anchor?.href || ""
        const selectedText = window.getSelection()?.toString()?.trim() || ""

        if (chrome.runtime?.id) {
          chrome.runtime
            .sendMessage({
              type: "HETA_CONTEXT_MENU_TARGET",
              anchorText,
              linkUrl,
              selectedText,
              pageUrl: window.location.href
            })
            .catch(() => {})
        }
      } catch {
        // Ignore DOM errors
      }
    }

    // Set up event listeners
    window.addEventListener("click", recordUserGesture, {
      capture: true,
      passive: true
    })
    window.addEventListener("auxclick", recordUserGesture, {
      capture: true,
      passive: true
    })
    window.addEventListener("keydown", recordUserGesture, {
      capture: true,
      passive: true
    })
    window.addEventListener("submit", recordUserGesture, {
      capture: true,
      passive: true
    })
    window.addEventListener("pointerdown", recordUserGesture, {
      capture: true,
      passive: true
    })
    window.addEventListener("contextmenu", handleContextMenu, {
      capture: true,
      passive: true
    })
    window.addEventListener("click", handleLinkClick, { capture: true })

    // Observe DOM for newly inserted meta refresh tags only while protection is active
    let metaRefreshObserver: MutationObserver | null = null

    const syncMutationObserver = () => {
      if (currentFreezeState.mode) {
        if (!metaRefreshObserver && document.documentElement) {
          try {
            metaRefreshObserver = new MutationObserver(() => {
              neutralizeMetaRefresh()
            })
            metaRefreshObserver.observe(document.documentElement, {
              childList: true,
              subtree: true
            })
          } catch {
            // Ignore
          }
        }
      } else if (metaRefreshObserver) {
        metaRefreshObserver.disconnect()
        metaRefreshObserver = null
      }
    }

    // Fetch initial freeze state from background
    try {
      if (chrome.runtime?.id) {
        chrome.runtime
          .sendMessage({ type: "HETA_GET_TAB_FREEZE_STATE" })
          .then((res) => {
            if (res?.entry) {
              currentFreezeState = {
                mode: res.entry.mode,
                lockedUrl: res.entry.lockedUrl
              }
              neutralizeMetaRefresh()
              syncMutationObserver()
            }
          })
          .catch(() => {})
      }
    } catch {
      // Ignore
    }

    // Listen for updates from background/popup
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message?.type === "HETA_SET_FREEZE_STATE") {
        currentFreezeState = {
          mode: message.mode,
          lockedUrl: message.lockedUrl || ""
        }
        neutralizeMetaRefresh()
        syncMutationObserver()
        sendResponse({ success: true })
        return true
      }

      if (message?.type === "HETA_CHECK_GESTURE") {
        const isRecent = Date.now() - lastUserInteraction < 2500
        sendResponse({
          hasRecentGesture: isRecent,
          lastInteraction: lastUserInteraction
        })
        return true
      }
    })
  }
})
