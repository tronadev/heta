import { STORAGE_KEYS } from "../core/storage/keys"
import type { FreezeMode } from "../core/types/freezeTab"
import { isUrlText } from "../core/utils/url"

export default defineContentScript({
  matches: ["http://*/*", "https://*/*"],
  allFrames: false,
  runAt: "document_start",
  main() {
    interface FreezeState {
      mode: FreezeMode | null
      lockedUrl: string
    }

    let currentFreezeState: FreezeState = {
      mode: null,
      lockedUrl: ""
    }

    let lastUserInteraction = 0
    let showContextMenuUrlInfo = false
    let metaRefreshObserver: MutationObserver | null = null

    const hasStorageLocal = () =>
      typeof chrome !== "undefined" &&
      typeof chrome.storage?.local?.get === "function"

    const hasNonEmptyObject = (value: unknown): boolean =>
      Boolean(
        value &&
          typeof value === "object" &&
          !Array.isArray(value) &&
          Object.keys(value as Record<string, unknown>).length > 0
      )

    const isNavigationElement = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false
      const anchor = target.closest("a[href], area[href]")
      if (!anchor) return false

      const rawHref = anchor.getAttribute("href")?.trim() || ""
      if (
        !rawHref ||
        rawHref.startsWith("#") ||
        rawHref.toLowerCase().startsWith("javascript:")
      ) {
        return false
      }

      return true
    }

    const isEnterNavigationTrigger = (event: KeyboardEvent): boolean => {
      if (event.key !== "Enter") return false
      return (
        isNavigationElement(event.target) ||
        (event.target instanceof Element &&
          Boolean(event.target.closest("form")))
      )
    }

    const neutralizeMetaRefreshInNode = (node: Node): void => {
      if (!(node instanceof Element)) return

      if (
        node.tagName === "META" &&
        node.getAttribute("http-equiv")?.toLowerCase() === "refresh"
      ) {
        node.remove()
        return
      }

      const nested = node.querySelectorAll('meta[http-equiv="refresh" i]')
      nested.forEach((el) => el.remove())
    }

    const neutralizeAllMetaRefresh = (): void => {
      if (!currentFreezeState.mode) return

      try {
        document
          .querySelectorAll('meta[http-equiv="refresh" i]')
          .forEach((el) => el.remove())
      } catch {
        // Ignore DOM errors
      }
    }

    const syncMutationObserver = (): void => {
      if (currentFreezeState.mode) {
        if (!metaRefreshObserver && document.documentElement) {
          try {
            metaRefreshObserver = new MutationObserver((mutations) => {
              if (!currentFreezeState.mode) return
              for (const mutation of mutations) {
                for (const node of mutation.addedNodes) {
                  neutralizeMetaRefreshInNode(node)
                }
              }
            })
            metaRefreshObserver.observe(document.documentElement, {
              childList: true,
              subtree: true
            })
          } catch {
            // Ignore observer errors
          }
        }
      } else if (metaRefreshObserver) {
        metaRefreshObserver.disconnect()
        metaRefreshObserver = null
      }
    }

    const applyFreezeState = (mode: FreezeMode | null, lockedUrl = ""): void => {
      currentFreezeState = { mode, lockedUrl }
      neutralizeAllMetaRefresh()
      syncMutationObserver()
    }

    const sendUserGesture = (isNavigationTrigger: boolean): void => {
      try {
        if (chrome.runtime?.id) {
          chrome.runtime
            .sendMessage({
              type: "HETA_USER_GESTURE",
              timestamp: lastUserInteraction,
              isNavigationTrigger
            })
            .catch(() => {})
        }
      } catch {
        // Ignore invalidated extension context
      }
    }

    const recordUserGesture = (event: Event): void => {
      if (!event.isTrusted) return

      lastUserInteraction = Date.now()
      if (currentFreezeState.mode !== "anti-redirect") return

      const isNavTrigger =
        event.type === "submit" ||
        (event.type === "pointerdown" && isNavigationElement(event.target)) ||
        (event instanceof KeyboardEvent && isEnterNavigationTrigger(event))

      sendUserGesture(isNavTrigger)
    }

    const handleNavigationClick = (event: MouseEvent): void => {
      if (!currentFreezeState.mode) return
      if (!isNavigationElement(event.target)) return

      if (currentFreezeState.mode === "freeze" || !event.isTrusted) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    const handleFormSubmit = (event: SubmitEvent): void => {
      if (!currentFreezeState.mode) return

      if (currentFreezeState.mode === "freeze" || !event.isTrusted) {
        event.preventDefault()
        event.stopPropagation()
      }
    }

    window.addEventListener("beforeunload", (event) => {
      if (!currentFreezeState.mode) return

      if (currentFreezeState.mode === "freeze") {
        event.preventDefault()
        event.returnValue = ""
        return ""
      }

      if (
        currentFreezeState.mode === "anti-redirect" &&
        Date.now() - lastUserInteraction > 2500
      ) {
        event.preventDefault()
        event.returnValue = ""
        return ""
      }
    })

    // Privacy-gated contextmenu listener:
    // - When diagnostic URL info is OFF (default), never read window.getSelection(),
    //   and only report anchors whose visible text itself looks like a URL.
    // - When diagnostic URL info is ON in Settings, send full target details.
    const handleContextMenu = (event: MouseEvent): void => {
      try {
        const target = event.target as HTMLElement | null
        const anchor = target?.closest("a")
        const anchorText =
          anchor?.innerText?.trim() || anchor?.textContent?.trim() || ""

        if (!showContextMenuUrlInfo) {
          if (!anchorText || !isUrlText(anchorText)) {
            return
          }
          if (chrome.runtime?.id) {
            chrome.runtime
              .sendMessage({
                type: "HETA_CONTEXT_MENU_TARGET",
                anchorText,
                linkUrl: anchor?.href || "",
                selectedText: "",
                pageUrl: ""
              })
              .catch(() => {})
          }
          return
        }

        const selectedText = window.getSelection()?.toString()?.trim() || ""
        if (chrome.runtime?.id) {
          chrome.runtime
            .sendMessage({
              type: "HETA_CONTEXT_MENU_TARGET",
              anchorText,
              linkUrl: anchor?.href || "",
              selectedText,
              pageUrl: window.location.href
            })
            .catch(() => {})
        }
      } catch {
        // Ignore DOM errors
      }
    }

    window.addEventListener("pointerdown", recordUserGesture, {
      capture: true,
      passive: true
    })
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
    window.addEventListener("contextmenu", handleContextMenu, {
      capture: true,
      passive: true
    })
    window.addEventListener("click", handleNavigationClick, { capture: true })
    window.addEventListener("auxclick", handleNavigationClick, {
      capture: true
    })
    window.addEventListener("submit", handleFormSubmit, { capture: true })

    // Keep diagnostic URL info flag synced with Settings
    if (typeof chrome !== "undefined" && chrome.storage?.onChanged) {
      chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== "local") return
        const flagChange = changes[STORAGE_KEYS.SHOW_CONTEXT_MENU_URL_INFO]
        if (flagChange) {
          showContextMenuUrlInfo = flagChange.newValue === true
        }
      })
    }

    // Idle Service Worker short-circuit:
    // Read freeze state map locally first so tabs never wake the background worker
    // when no tabs are currently protected.
    const initializeFromStorage = async (): Promise<void> => {
      try {
        let shouldQueryBackground = true

        if (hasStorageLocal()) {
          const result = await chrome.storage.local.get([
            STORAGE_KEYS.FREEZE_TAB_STATE,
            STORAGE_KEYS.SHOW_CONTEXT_MENU_URL_INFO
          ])
          showContextMenuUrlInfo =
            result?.[STORAGE_KEYS.SHOW_CONTEXT_MENU_URL_INFO] === true
          shouldQueryBackground = hasNonEmptyObject(
            result?.[STORAGE_KEYS.FREEZE_TAB_STATE]
          )
        }

        if (!shouldQueryBackground || !chrome.runtime?.id) {
          return
        }

        const res = await chrome.runtime.sendMessage({
          type: "HETA_GET_TAB_FREEZE_STATE"
        })
        if (res?.entry) {
          applyFreezeState(res.entry.mode, res.entry.lockedUrl)
        }
      } catch {
        // Ignore storage / messaging errors
      }
    }

    void initializeFromStorage()

    // Listen for live updates from background / popup
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message?.type === "HETA_SET_FREEZE_STATE") {
        applyFreezeState(message.mode ?? null, message.lockedUrl || "")
        sendResponse({ success: true })
        return true
      }
    })
  }
})
