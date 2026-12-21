// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from "vitest"

import { STORAGE_KEYS } from "../../core/storage/keys"
import { createMockEvent } from "../chromeMocks"

const flushAsync = () => new Promise((resolve) => setTimeout(resolve, 25))

const setupContentScript = async (
  initialStorage: Record<string, unknown> = {}
) => {
  vi.resetModules()
  const onMessage = createMockEvent<
    [unknown, chrome.runtime.MessageSender, (response?: unknown) => void]
  >()
  const onStorageChanged = createMockEvent<
    [Record<string, { oldValue?: unknown; newValue?: unknown }>, string]
  >()
  const sendMessage = vi.fn(async (_message?: unknown) => ({ entry: null }))
  const storageGet = vi.fn(async () => ({ ...initialStorage }))

  vi.stubGlobal("chrome", {
    runtime: {
      id: "test-extension-id",
      sendMessage,
      onMessage: onMessage.event
    },
    storage: {
      local: { get: storageGet },
      onChanged: onStorageChanged.event
    }
  })

  const mod = await import("../../entrypoints/freeze-guard.content")
  mod.default.main(
    {} as NonNullable<Parameters<typeof mod.default.main>[0]>
  )
  await flushAsync()

  const setMode = (mode: "freeze" | "anti-redirect" | null, lockedUrl = "") => {
    const sendResponse = vi.fn()
    onMessage.emit(
      { type: "HETA_SET_FREEZE_STATE", mode, lockedUrl },
      {} as chrome.runtime.MessageSender,
      sendResponse
    )
    return sendResponse
  }

  return { onMessage, onStorageChanged, sendMessage, storageGet, setMode }
}

describe("freeze-guard content script", () => {
  beforeEach(() => {
    document.head.innerHTML = ""
    document.body.innerHTML = ""
  })

  it("short-circuits background query when freezeTabState is empty", async () => {
    const { sendMessage, storageGet } = await setupContentScript({
      [STORAGE_KEYS.FREEZE_TAB_STATE]: {}
    })
    expect(storageGet).toHaveBeenCalled()
    expect(sendMessage).not.toHaveBeenCalledWith({
      type: "HETA_GET_TAB_FREEZE_STATE"
    })
  })

  it("queries background when at least one protected tab exists in storage", async () => {
    const { sendMessage } = await setupContentScript({
      [STORAGE_KEYS.FREEZE_TAB_STATE]: { "1": { tabId: 1 } }
    })
    expect(sendMessage).toHaveBeenCalledWith({
      type: "HETA_GET_TAB_FREEZE_STATE"
    })
  })

  it("removes existing and newly inserted meta refresh tags while active", async () => {
    const { setMode } = await setupContentScript()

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

    await flushAsync()
    expect(document.querySelector('meta[http-equiv="refresh" i]')).toBeNull()

    setMode(null, "")
    const allowedMeta = document.createElement("meta")
    allowedMeta.setAttribute("http-equiv", "refresh")
    allowedMeta.setAttribute("content", "5;url=https://ok.example.com")
    document.head.appendChild(allowedMeta)
    await flushAsync()
    expect(document.querySelector('meta[http-equiv="refresh" i]')).not.toBeNull()
  })

  it("blocks link clicks, form submit, and beforeunload in freeze mode while allowing UI buttons", async () => {
    const { setMode } = await setupContentScript()
    document.body.innerHTML =
      '<a id="link" href="https://other.example.com">Go</a>' +
      '<button id="btn" type="button">Play</button>' +
      '<form id="form"><button type="submit">Send</button></form>'

    setMode("freeze", "https://locked.example.com")

    const link = document.getElementById("link") as HTMLAnchorElement
    const linkClick = new MouseEvent("click", {
      bubbles: true,
      cancelable: true
    })
    link.dispatchEvent(linkClick)
    expect(linkClick.defaultPrevented).toBe(true)

    const btn = document.getElementById("btn") as HTMLButtonElement
    const btnClick = new MouseEvent("click", {
      bubbles: true,
      cancelable: true
    })
    btn.dispatchEvent(btnClick)
    expect(btnClick.defaultPrevented).toBe(false)

    const form = document.getElementById("form") as HTMLFormElement
    const submitEvent = new Event("submit", {
      bubbles: true,
      cancelable: true
    })
    form.dispatchEvent(submitEvent)
    expect(submitEvent.defaultPrevented).toBe(true)

    const unloadEvent = new Event("beforeunload", { cancelable: true })
    window.dispatchEvent(unloadEvent)
    expect(unloadEvent.defaultPrevented).toBe(true)
  })

  it("does not trigger navigation suspend for target=_blank, download, modifier Enter, and throttles passive gestures", async () => {
    const { setMode, sendMessage } = await setupContentScript()
    document.body.innerHTML =
      '<a id="blank" href="https://new.example.com" target="_blank">New Tab</a>' +
      '<a id="dl" href="https://new.example.com/file.zip" download>Download</a>' +
      '<input id="input" type="text" />'

    setMode("anti-redirect", "https://locked.example.com")
    sendMessage.mockClear()

    const blank = document.getElementById("blank") as HTMLAnchorElement
    const blankEnter = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true
    })
    Object.defineProperty(blankEnter, "isTrusted", { value: true })
    blank.dispatchEvent(blankEnter)

    const dl = document.getElementById("dl") as HTMLAnchorElement
    const dlEnter = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true
    })
    Object.defineProperty(dlEnter, "isTrusted", { value: true })
    dl.dispatchEvent(dlEnter)

    // Rapid typing on non-navigation input should be throttled to 1 passive IPC call
    const input = document.getElementById("input") as HTMLInputElement
    for (const ch of ["a", "b", "c", "d"]) {
      const evt = new KeyboardEvent("keydown", { key: ch, bubbles: true })
      Object.defineProperty(evt, "isTrusted", { value: true })
      input.dispatchEvent(evt)
    }

    const gestureCalls = sendMessage.mock.calls.filter(
      ([msg]) =>
        (msg as { type?: string } | undefined)?.type === "HETA_USER_GESTURE"
    )
    expect(gestureCalls).toHaveLength(1)
    expect(
      (gestureCalls[0]?.[0] as { isNavigationTrigger?: boolean })
        .isNavigationTrigger
    ).toBe(false)
  })

  it("blocks synthetic navigation clicks in anti-redirect mode", async () => {
    const { setMode } = await setupContentScript()
    document.body.innerHTML =
      '<a id="link" href="https://other.example.com">Go</a>'
    const link = document.getElementById("link") as HTMLAnchorElement

    setMode("anti-redirect", "https://locked.example.com")

    const syntheticClick = new MouseEvent("click", {
      bubbles: true,
      cancelable: true
    })
    link.dispatchEvent(syntheticClick)
    expect(syntheticClick.defaultPrevented).toBe(true)
  })

  it("detaches beforeunload when unprotected so bfcache stays eligible", async () => {
    const addSpy = vi.spyOn(window, "addEventListener")
    const removeSpy = vi.spyOn(window, "removeEventListener")
    const { setMode } = await setupContentScript()

    expect(
      addSpy.mock.calls.some(([type]) => type === "beforeunload")
    ).toBe(false)

    setMode("freeze", "https://locked.example.com")
    expect(
      addSpy.mock.calls.some(([type]) => type === "beforeunload")
    ).toBe(true)

    setMode(null, "")
    expect(
      removeSpy.mock.calls.some(([type]) => type === "beforeunload")
    ).toBe(true)

    addSpy.mockRestore()
    removeSpy.mockRestore()
  })

  it("gates contextmenu scraping behind SHOW_CONTEXT_MENU_URL_INFO except for URL-text anchors", async () => {
    const { sendMessage, onStorageChanged } = await setupContentScript({
      [STORAGE_KEYS.SHOW_CONTEXT_MENU_URL_INFO]: false
    })
    document.body.innerHTML =
      '<a id="plain" href="https://target.example.com/item">Read Article</a>' +
      '<a id="urlAnchor" href="https://target.example.com/doc">https://target.example.com/doc</a>'

    // Plain anchor with diagnostic flag OFF -> no background message
    const plain = document.getElementById("plain") as HTMLAnchorElement
    plain.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true })
    )
    expect(sendMessage).not.toHaveBeenCalled()

    // Anchor whose visible text is a URL -> sent without selectedText/pageUrl
    const urlAnchor = document.getElementById("urlAnchor") as HTMLAnchorElement
    urlAnchor.dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true })
    )
    expect(sendMessage).toHaveBeenCalledWith({
      type: "HETA_CONTEXT_MENU_TARGET",
      anchorText: "https://target.example.com/doc",
      linkUrl: "https://target.example.com/doc",
      selectedText: "",
      pageUrl: ""
    })

    // Enabling diagnostic flag via storage.onChanged enables full reporting
    sendMessage.mockClear()
    onStorageChanged.emit(
      {
        [STORAGE_KEYS.SHOW_CONTEXT_MENU_URL_INFO]: {
          oldValue: false,
          newValue: true
        }
      },
      "local"
    )
    plain.dispatchEvent(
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
