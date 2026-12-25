// @vitest-environment happy-dom
import { act, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { fakeBrowser } from "wxt/testing/fake-browser"

import { STORAGE_KEYS, type InstanceRecord } from "../../core"
import { ConfirmProvider, ToastProvider } from "../../ui"
import { InstancesFeature } from "./InstancesFeature"

const makeInstance = (overrides: Partial<InstanceRecord> = {}): InstanceRecord => ({
  id: "inst-1",
  name: "Work",
  color: "#0f766e",
  icon: "briefcase",
  tabs: [
    {
      title: "Docs",
      url: "https://docs.example.com",
      groupId: 1,
      groupKey: "group-1",
      pinned: false
    },
    {
      title: "API",
      url: "https://api.example.com",
      groupId: 1,
      groupKey: "group-1",
      pinned: false
    }
  ],
  groups: [{ id: "group-1", title: "Docs", color: "blue", collapsed: false }],
  createdAt: "2026-01-01T00:00:00.000Z",
  modifiedAt: "2026-01-01T00:00:00.000Z",
  lastSavedAt: "2026-01-01T00:00:00.000Z",
  lastOpenedAt: null,
  ...overrides
})

const renderInstances = () =>
  render(
    <ConfirmProvider>
      <ToastProvider>
        <InstancesFeature />
      </ToastProvider>
    </ConfirmProvider>
  )

describe("InstancesFeature", () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    await fakeBrowser.storage.local.set({
      [STORAGE_KEYS.INSTANCES_INITIALIZED]: true,
      [STORAGE_KEYS.INSTANCES]: [
        makeInstance(),
        makeInstance({
          id: "inst-2",
          name: "Empty Slot",
          tabs: [],
          groups: undefined,
          lastSavedAt: null
        })
      ]
    })
  })

  it("opens OpenInstanceDialog with 4 modes, flattens note for saved groups, disables New Tab Group when unsupported, and persists chosen mode", async () => {
    const user = userEvent.setup()
    // Ensure tabGroups is not supported -> New Tab Group disabled
    const origTabGroups = (globalThis.chrome as { tabGroups?: unknown }).tabGroups
    const origGroupFn = (globalThis.chrome?.tabs as { group?: unknown } | undefined)?.group
    const origTabs = globalThis.chrome?.tabs
    Object.assign(globalThis.chrome, {
      tabGroups: undefined,
      tabs: {
        ...origTabs,
        create: vi.fn(async () => ({ id: 101 })),
        query: vi.fn(async () => []),
        remove: vi.fn(async () => {}),
        update: vi.fn(async () => ({})),
        group: undefined
      },
      windows: {
        create: vi.fn(async () => ({ id: 77, tabs: [{ id: 101 }] })),
        update: vi.fn(async () => ({})),
        getCurrent: vi.fn(async () => ({ id: 1 }))
      }
    })

    try {
      renderInstances()

      await waitFor(() => {
        expect(screen.getByText("Work")).toBeInTheDocument()
      })
      const capsule = screen.getByRole("button", { name: "2 tabs, 1 group" })
      expect(capsule).toBeInTheDocument()

      await user.hover(capsule)
      await waitFor(() => {
        expect(screen.getByRole("tooltip")).toHaveTextContent("Docs")
      })

      const openButtons = screen.getAllByTitle("Open tabs from this instance")
      await user.click(openButtons[0]!)

      expect(screen.getByText('Open "Work"')).toBeInTheDocument()
      expect(screen.getByText("Flattens 1 saved group into one.")).toBeInTheDocument()

      const groupBtn = screen.getByRole("button", { name: /New Tab Group/i })
      expect(groupBtn).toBeDisabled()

      const newWinBtn = screen.getByRole("button", { name: /New Window/i })
      await user.click(newWinBtn)
      await user.click(screen.getByRole("button", { name: "Open Tabs" }))

      await waitFor(async () => {
        const stored = await fakeBrowser.storage.local.get(
          STORAGE_KEYS.INSTANCE_OPEN_MODE
        )
        expect(stored[STORAGE_KEYS.INSTANCE_OPEN_MODE]).toBe("new-window")
      })
    } finally {
      Object.assign(globalThis.chrome, {
        tabGroups: origTabGroups,
        tabs: { ...origTabs, group: origGroupFn }
      })
    }
  })

  it("asks overwrite confirmation when saving over a non-empty instance", async () => {
    const user = userEvent.setup()
    renderInstances()

    await waitFor(() => {
      expect(screen.getByText("Work")).toBeInTheDocument()
    })

    const saveButtons = screen.getAllByTitle(
      "Save all current window tabs and groups to this instance"
    )
    await user.click(saveButtons[0]!)

    expect(screen.getByText('Overwrite "Work"?')).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: "Cancel" }))
    await waitFor(() => {
      expect(screen.queryByText('Overwrite "Work"?')).not.toBeInTheDocument()
    })
  })

  it("opens dropdown menu upward only when there are enough cards above to avoid clipping", async () => {
    const user = userEvent.setup()
    await fakeBrowser.storage.local.set({
      [STORAGE_KEYS.INSTANCES_INITIALIZED]: true,
      [STORAGE_KEYS.INSTANCES]: [
        makeInstance({ id: "inst-1", name: "One" }),
        makeInstance({ id: "inst-2", name: "Two" }),
        makeInstance({ id: "inst-3", name: "Three" }),
        makeInstance({ id: "inst-4", name: "Four", tabs: [], groups: undefined })
      ]
    })

    renderInstances()

    await waitFor(() => {
      expect(screen.getByText("Four")).toBeInTheDocument()
    })

    const menuButtons = screen.getAllByTitle("More options")
    await user.click(menuButtons[3]!)

    const deleteBtn = screen.getByRole("button", { name: "Delete" })
    expect(deleteBtn.parentElement?.className).toContain("bottom-full")
  })

  it("preserves exact tab order in the capsule popover instead of hoisting groups", async () => {
    const user = userEvent.setup()
    await fakeBrowser.storage.local.set({
      [STORAGE_KEYS.INSTANCES_INITIALIZED]: true,
      [STORAGE_KEYS.INSTANCES]: [
        makeInstance({
          id: "inst-order",
          name: "Ordered",
          tabs: [
            { title: "First Ungrouped", url: "https://first.example.com", groupId: null },
            { title: "Grouped A", url: "https://a.example.com", groupId: 1, groupKey: "g1" },
            { title: "Last Ungrouped", url: "https://last.example.com", groupId: null }
          ],
          groups: [{ id: "g1", title: "Mid Group", color: "orange" }]
        })
      ]
    })

    renderInstances()
    await waitFor(() => {
      expect(screen.getByText("Ordered")).toBeInTheDocument()
    })

    await user.hover(screen.getByRole("button", { name: "3 tabs, 1 group" }))
    await waitFor(() => {
      expect(screen.getByRole("tooltip")).toBeInTheDocument()
    })

    const tooltipText = screen.getByRole("tooltip").textContent ?? ""
    expect(tooltipText.indexOf("First Ungrouped")).toBeLessThan(
      tooltipText.indexOf("Mid Group")
    )
    expect(tooltipText.indexOf("Mid Group")).toBeLessThan(
      tooltipText.indexOf("Last Ungrouped")
    )
  })

  it("stays synchronized when storage changes externally", async () => {
    renderInstances()

    await waitFor(() => {
      expect(screen.getByText("Work")).toBeInTheDocument()
    })

    await act(async () => {
      await fakeBrowser.storage.local.set({
        [STORAGE_KEYS.INSTANCES]: [
          makeInstance({ id: "inst-bg", name: "From Background" })
        ]
      })
    })

    await waitFor(() => {
      expect(screen.getByText("From Background")).toBeInTheDocument()
    })
  })
})
