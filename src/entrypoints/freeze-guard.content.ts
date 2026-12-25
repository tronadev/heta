import { FREEZE_MESSAGES } from "../core/freeze-tab/freezeModes"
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
    let lastSentPassiveGesture = 0
    let showContextMenuUrlInfo = false
    let beforeUnloadAttached = false
    let metaRefreshObserver: MutationObserver | null = null

    const PASSIVE_GESTURE_THROTTLE_MS = 500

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

    const isSameTabNavigationElement = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false
      const anchor = target.closest("a[href], area[href]")
      if (!anchor) return false

      if (anchor.hasAttribute("download")) {
        return false
      }

      const linkTarget = anchor.getAttribute("target")?.trim().toLowerCase()
      if (
        linkTarget &&
        linkTarget !== "_self" &&
        linkTarget !== "_top" &&
        linkTarget !== "_parent"
      ) {
        return false
      }

      return isNavigationElement(anchor)
    }

    const hasOpenInOtherContextModifier = (
      event: PointerEvent | MouseEvent | KeyboardEvent
    ): boolean =>
      event.ctrlKey || event.metaKey || event.shiftKey || event.altKey

    const isEnterNavigationTrigger = (event: KeyboardEvent): boolean => {
      if (event.key !== "Enter" || hasOpenInOtherContextModifier(event)) {
        return false
      }
      return (
        isSameTabNavigationElement(event.target) ||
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

    const handleBeforeUnload = (event: BeforeUnloadEvent): string | undefined => {
      if (!currentFreezeState.mode) return undefined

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

      return undefined
    }

    // Attach beforeunload only while a tab is actively protected so unprotected
    // pages remain eligible for Back/Forward Cache (bfcache).
    const syncBeforeUnloadListener = (): void => {
      if (currentFreezeState.mode && !beforeUnloadAttached) {
        window.addEventListener("beforeunload", handleBeforeUnload)
        beforeUnloadAttached = true
      } else if (!currentFreezeState.mode && beforeUnloadAttached) {
        window.removeEventListener("beforeunload", handleBeforeUnload)
        beforeUnloadAttached = false
      }
    }

    const applyFreezeState = (mode: FreezeMode | null, lockedUrl = ""): void => {
      currentFreezeState = { mode, lockedUrl }
      neutralizeAllMetaRefresh()
      syncMutationObserver()
      syncBeforeUnloadListener()
    }

    const sendUserGesture = (isNavigationTrigger: boolean): void => {
      try {
        if (chrome.runtime?.id) {
          chrome.runtime
            .sendMessage({
              type: FREEZE_MESSAGES.USER_GESTURE,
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

      const now = Date.now()
      lastUserInteraction = now
      if (currentFreezeState.mode !== "anti-redirect") return

      const isPrimaryPointerNav =
        event.type === "pointerdown" &&
        event instanceof PointerEvent &&
        event.button === 0 &&
        !hasOpenInOtherContextModifier(event) &&
        isSameTabNavigationElement(event.target)

      const isNavTrigger =
        event.type === "submit" ||
        isPrimaryPointerNav ||
        (event instanceof KeyboardEvent && isEnterNavigationTrigger(event))

      if (isNavTrigger) {
        lastSentPassiveGesture = now
        sendUserGesture(true)
        return
      }

      if (now - lastSentPassiveGesture >= PASSIVE_GESTURE_THROTTLE_MS) {
        lastSentPassiveGesture = now
        sendUserGesture(false)
      }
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
                type: FREEZE_MESSAGES.CONTEXT_MENU_TARGET,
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
              type: FREEZE_MESSAGES.CONTEXT_MENU_TARGET,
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
          type: FREEZE_MESSAGES.GET_TAB_STATE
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
      if (message?.type === FREEZE_MESSAGES.SET_STATE) {
        applyFreezeState(message.mode ?? null, message.lockedUrl || "")
        sendResponse({ success: true })
        return true
      }
    })
  }
})
