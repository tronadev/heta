// @vitest-environment happy-dom
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest"

import { createMockEvent } from "../chromeMocks"
import freezeGuard from "../../entrypoints/freeze-guard.content"

const onMessage = createMockEvent<
  [unknown, chrome.runtime.MessageSender, (response?: unknown) => void]
>()
const sendMessage = vi.fn(async () => ({ entry: null }))

const setMode = (mode: "freeze" | "anti-redirect" | null, lockedUrl = "") => {
  const sendResponse = vi.fn()
  onMessage.emit(
    { type: "HETA_SET_FREEZE_STATE", mode, lockedUrl },
    {} as chrome.runtime.MessageSender,
    sendResponse
  )
  return sendResponse
}

describe("freeze-guard content script", () => {
  beforeAll(() => {
    vi.stubGlobal("chrome", {
      runtime: {
        id: "test-extension-id",
        sendMessage,
        onMessage: onMessage.event
      }
    })
    freezeGuard.main(
      {} as NonNullable<Parameters<typeof freezeGuard.main>[0]>
    )
  })

  beforeEach(() => {
    // Re-stub chrome because global setup resets globals before each test
    vi.stubGlobal("chrome", {
      runtime: {
        id: "test-extension-id",
        sendMessage,
        onMessage: onMessage.event
      }
    })
    sendMessage.mockClear()
    document.head.innerHTML = ""
    document.body.innerHTML = ""
    setMode(null, "")
  })

  it("removes existing and newly inserted meta refresh tags while protection is active", async () => {
    const existing = document.createElement("meta")
    existing.setAttribute("http-equiv", "refresh")
    existing.setAttribute("content", "0;url=https://evil.example.com")
    document.head.appendChild(existing)

    const sendResponse = setMode("freeze", "https://locked.example.com")
    expect(sendResponse).toHaveBeenCalledWith({ success: true })
    expect(document.querySelector('meta[http-equiv="refresh" i]')).toBeNull()

    const dynamicMeta = document.createElement("meta")
    dynamicMeta.setAttribute("http-equiv", "refresh")
    dynamicMeta.setAttribute("content", "1;url=https://evil2.example.com")
    document.head.appendChild(dynamicMeta)

    // Allow MutationObserver microtask to fire
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(document.querySelector('meta[http-equiv="refresh" i]')).toBeNull()

    // Turning protection off stops removing meta tags
    setMode(null, "")
    const allowedMeta = document.createElement("meta")
    allowedMeta.setAttribute("http-equiv", "refresh")
    allowedMeta.setAttribute("content", "5;url=https://ok.example.com")
    document.head.appendChild(allowedMeta)
    await new Promise((resolve) => setTimeout(resolve, 20))
    expect(document.querySelector('meta[http-equiv="refresh" i]')).not.toBeNull()
  })

  it("blocks anchor clicks and triggers beforeunload prevention in freeze mode", () => {
    document.body.innerHTML = '<a id="link" href="https://other.example.com">Go</a>'
    const link = document.getElementById("link") as HTMLAnchorElement

    setMode("freeze", "https://locked.example.com")

    const clickEvent = new MouseEvent("click", {
      bubbles: true,
      cancelable: true
    })
    link.dispatchEvent(clickEvent)
    expect(clickEvent.defaultPrevented).toBe(true)

    const unloadEvent = new Event("beforeunload", { cancelable: true })
    window.dispatchEvent(unloadEvent)
    expect(unloadEvent.defaultPrevented).toBe(true)
  })

  it("blocks synthetic clicks in anti-redirect mode and responds to HETA_CHECK_GESTURE", () => {
    document.body.innerHTML = '<a id="link" href="https://other.example.com">Go</a>'
    const link = document.getElementById("link") as HTMLAnchorElement

    setMode("anti-redirect", "https://locked.example.com")

    const syntheticClick = new MouseEvent("click", {
      bubbles: true,
      cancelable: true
    })
    link.dispatchEvent(syntheticClick)
    expect(syntheticClick.defaultPrevented).toBe(true)

    const sendResponse = vi.fn()
    onMessage.emit(
      { type: "HETA_CHECK_GESTURE" },
      {} as chrome.runtime.MessageSender,
      sendResponse
    )
    expect(sendResponse).toHaveBeenCalledWith(
      expect.objectContaining({ hasRecentGesture: false })
    )
  })

  it("allows clicks when protection is disabled", () => {
    document.body.innerHTML = '<a id="link" href="#local">Go</a>'
    const link = document.getElementById("link") as HTMLAnchorElement

    const clickEvent = new MouseEvent("click", {
      bubbles: true,
      cancelable: true
    })
    link.dispatchEvent(clickEvent)
    expect(clickEvent.defaultPrevented).toBe(false)
  })

  it("sends context menu anchor metadata to background", () => {
    document.body.innerHTML =
      '<a id="ctx" href="https://target.example.com/item">Read Article</a>'
    const link = document.getElementById("ctx") as HTMLAnchorElement

    link.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true })
    )

    expect(sendMessage).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "HETA_CONTEXT_MENU_TARGET",
        anchorText: "Read Article",
        linkUrl: "https://target.example.com/item"
      })
    )
  })
})
