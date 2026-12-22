// @vitest-environment happy-dom
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

import { saveFreezeTabState, savePendingProtectedUrl } from "../../core"
import { createMockActionApi, createMockDnrApi } from "../../test/chromeMocks"
import { ConfirmProvider, ToastProvider } from "../../ui"
import { FreezeTabFeature } from "./FreezeTabFeature"

const renderFreezeFeature = () =>
  render(
    <ConfirmProvider>
      <ToastProvider>
        <FreezeTabFeature />
      </ToastProvider>
    </ConfirmProvider>
  )

describe("FreezeTabFeature", () => {
  const setupChrome = (options?: {
    hasHostPermission?: boolean
    dnrFail?: boolean
    tabs?: chrome.tabs.Tab[]
  }) => {
    const mockDnr = createMockDnrApi()
    const mockAction = createMockActionApi()
    const tabs = options?.tabs ?? [
      {
        id: 1,
        windowId: 100,
        active: true,
        url: "https://example.com/article",
        title: "Example Article"
      } as chrome.tabs.Tab,
      {
        id: 2,
        windowId: 200,
        active: false,
        url: "https://news.example.org/",
        title: "News Page"
      } as chrome.tabs.Tab
    ]

    const permissionsContains = vi.fn(
      async () => options?.hasHostPermission ?? true
    )
    const permissionsRequest = vi.fn(async () => true)
    const tabsUpdate = vi.fn(async () => ({}))
    const tabsGet = vi.fn(
      async (tabId: number) => tabs.find((t) => t.id === tabId) ?? null
    )
    const windowsUpdate = vi.fn(async () => ({}))
    const tabsQuery = vi.fn(async (queryInfo: { active?: boolean }) =>
      queryInfo?.active ? [tabs[0]] : tabs
    )

    vi.stubGlobal("chrome", {
      storage: globalThis.chrome.storage,
      declarativeNetRequest: options?.dnrFail
        ? {
            updateSessionRules: vi.fn(async () => {
              throw new Error("DNR error")
            }),
            getSessionRules: vi.fn(async () => [])
          }
        : mockDnr.api,
      action: mockAction.api,
      permissions: {
        contains: permissionsContains,
        request: permissionsRequest
      },
      tabs: {
        query: tabsQuery,
        get: tabsGet,
        update: tabsUpdate,
        sendMessage: vi.fn(async () => ({ success: true })),
        create: vi.fn(async ({ url }: { url: string }) => ({
          id: 99,
          title: url,
          url
        }))
      },
      windows: {
        update: windowsUpdate
      }
    })

    return {
      mockDnr,
      mockAction,
      permissionsContains,
      permissionsRequest,
      tabsUpdate,
      windowsUpdate
    }
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("toggles Freeze Mode on active tab and displays protected tab row", async () => {
    const user = userEvent.setup()
    const { mockDnr, mockAction } = setupChrome()

    renderFreezeFeature()

    expect(await screen.findByText("Example Article")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /Freeze Mode/i }))

    await waitFor(() => {
      expect(
        screen.getByText("Active: Full Navigation Freeze")
      ).toBeInTheDocument()
    })
    expect(mockDnr.getSessionRulesSnapshot()).toHaveLength(2)
    expect(mockAction.badges.get(1)).toEqual({ text: "F", color: "#f97316" })
  })

  it("shows error toast and does not activate when DNR rule application fails", async () => {
    const user = userEvent.setup()
    setupChrome({ dnrFail: true })

    renderFreezeFeature()
    expect(await screen.findByText("Example Article")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /Freeze Mode/i }))

    expect(
      await screen.findByText(/Could not apply browser protection rule/i)
    ).toBeInTheDocument()
    expect(
      screen.queryByText("Active: Full Navigation Freeze")
    ).not.toBeInTheDocument()
  })

  it("focuses tab window on Switch to Tab and supports Unlock All confirmation", async () => {
    const user = userEvent.setup()
    const { tabsUpdate, windowsUpdate } = setupChrome()

    await saveFreezeTabState({
      "1": {
        tabId: 1,
        lockedUrl: "https://example.com/article",
        title: "Example Article",
        mode: "freeze",
        ruleId: 30002,
        allowRuleId: 30003,
        createdAt: "2026-01-01T00:00:00.000Z"
      },
      "2": {
        tabId: 2,
        lockedUrl: "https://news.example.org/",
        title: "News Page",
        mode: "anti-redirect",
        ruleId: 30004,
        allowRuleId: 30005,
        createdAt: "2026-01-02T00:00:00.000Z"
      }
    })

    renderFreezeFeature()
    expect(await screen.findByText("News Page")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Switch to News Page" }))
    await waitFor(() => {
      expect(tabsUpdate).toHaveBeenCalledWith(2, { active: true })
      expect(windowsUpdate).toHaveBeenCalledWith(200, { focused: true })
    })

    await user.click(screen.getByRole("button", { name: "Unlock All" }))
    expect(
      await screen.findByText("Unlock all protected tabs?")
    ).toBeInTheDocument()

    const confirmButtons = screen.getAllByRole("button", { name: "Unlock All" })
    await user.click(confirmButtons[confirmButtons.length - 1])

    expect(
      await screen.findByText("No tabs currently locked")
    ).toBeInTheDocument()
  })

  it("displays host permission banner when access is missing and requests it on click", async () => {
    const user = userEvent.setup()
    const { permissionsRequest } = setupChrome({ hasHostPermission: false })

    renderFreezeFeature()
    expect(
      await screen.findByText(/Website access is required/i)
    ).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Grant Access" }))
    await waitFor(() => {
      expect(permissionsRequest).toHaveBeenCalledWith({
        origins: ["http://*/*", "https://*/*"]
      })
    })
  })

  it("edits a protected tab locked URL via EditProtectedUrlDialog", async () => {
    const user = userEvent.setup()
    const { tabsUpdate } = setupChrome()

    await saveFreezeTabState({
      "1": {
        tabId: 1,
        lockedUrl: "https://example.com/article",
        title: "Example Article",
        mode: "freeze",
        ruleId: 30002,
        allowRuleId: 30003,
        createdAt: "2026-01-01T00:00:00.000Z"
      }
    })

    renderFreezeFeature()
    await user.click(
      await screen.findByRole("button", {
        name: "Edit URL for Example Article"
      })
    )
    expect(await screen.findByText("Edit Protected URL")).toBeInTheDocument()

    const input = screen.getByLabelText("Locked URL:")
    await user.clear(input)
    await user.type(input, "updated.example.com/post")
    await user.click(screen.getByRole("button", { name: "Save URL" }))

    await waitFor(() => {
      expect(tabsUpdate).toHaveBeenCalledWith(1, {
        url: "https://updated.example.com/post"
      })
    })
    await waitFor(() => {
      expect(
        screen.queryByText("Edit Protected URL")
      ).not.toBeInTheDocument()
    })
    expect(
      screen.queryByText("Locked URL updated.")
    ).not.toBeInTheDocument()
  })

  it("opens OpenProtectedTabDialog from pending URL and rejects invalid schemes", async () => {
    const user = userEvent.setup()
    setupChrome()
    await savePendingProtectedUrl("javascript:alert(1)")

    renderFreezeFeature()
    expect(
      await screen.findByText("Open in Protected Tab")
    ).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /Open with Freeze/i }))
    expect(
      await screen.findByText("Please enter a valid http/https URL.")
    ).toBeInTheDocument()
  })
})
