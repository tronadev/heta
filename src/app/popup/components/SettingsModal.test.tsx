// @vitest-environment happy-dom
import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { fakeBrowser } from "wxt/testing/fake-browser"

import { STORAGE_KEYS, THEME_CACHE_KEY } from "../../../core"
import { I18nProvider } from "../../../core/i18n/react"
import { SettingsModal } from "./SettingsModal"

describe("SettingsModal", () => {
  beforeEach(async () => {
    window.localStorage.clear()
    document.documentElement.classList.remove("dark")
    document.documentElement.removeAttribute("data-theme")
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn()
      }))
    })
    await fakeBrowser.storage.local.clear()
  })

  it("renders flat Appearance, Context Menu, and Diagnostics sections and switches theme", async () => {
    const user = userEvent.setup()
    render(<SettingsModal onClose={vi.fn()} open={true} />)

    expect(await screen.findByText("Appearance")).toBeInTheDocument()
    expect(screen.getByText("Context Menu")).toBeInTheDocument()
    expect(screen.getByText("Diagnostics")).toBeInTheDocument()

    const darkButton = screen.getByRole("button", { name: "Dark" })
    await user.click(darkButton)

    await waitFor(async () => {
      const saved = await fakeBrowser.storage.local.get(
        STORAGE_KEYS.THEME_PREFERENCE
      )
      expect(saved[STORAGE_KEYS.THEME_PREFERENCE]).toBe("dark")
    })

    expect(document.documentElement.classList.contains("dark")).toBe(true)
    expect(window.localStorage.getItem(THEME_CACHE_KEY)).toBe("dark")

    await user.click(screen.getByRole("button", { name: "Light" }))
    await waitFor(() => {
      expect(document.documentElement.classList.contains("dark")).toBe(false)
    })
    expect(window.localStorage.getItem(THEME_CACHE_KEY)).toBe("light")
  })

  it("persists context menu layout preferences", async () => {
    const user = userEvent.setup()
    render(<SettingsModal onClose={vi.fn()} open={true} />)

    await screen.findByText("Linked Instance")

    const cascadingButtons = screen.getAllByRole("button", {
      name: "Cascading"
    })
    await user.click(cascadingButtons[0])

    await waitFor(async () => {
      const saved = await fakeBrowser.storage.local.get(
        STORAGE_KEYS.CONTEXT_MENU_SETTINGS
      )
      expect(saved[STORAGE_KEYS.CONTEXT_MENU_SETTINGS]).toMatchObject({
        instanceSection: "cascading"
      })
    })
  })

  it("renders Redirect section and toggles temporary redirect badge preference", async () => {
    const user = userEvent.setup()
    render(<SettingsModal onClose={vi.fn()} open={true} />)

    expect(await screen.findByText("Redirect")).toBeInTheDocument()
    expect(
      screen.getByText("Show temporary badge on redirect")
    ).toBeInTheDocument()

    const switches = screen.getAllByRole("switch")
    // First switch is Redirect badge (off by default)
    const redirectBadgeSwitch = switches[0]
    expect(redirectBadgeSwitch).toHaveAttribute("aria-checked", "false")

    await user.click(redirectBadgeSwitch)

    await waitFor(async () => {
      const saved = await fakeBrowser.storage.local.get(
        STORAGE_KEYS.REDIRECT_BADGE_ENABLED
      )
      expect(saved[STORAGE_KEYS.REDIRECT_BADGE_ENABLED]).toBe(true)
    })
  })

  it("renders Language selector inside Appearance and switches locale to Vietnamese", async () => {
    const user = userEvent.setup()
    render(
      <I18nProvider initialLocale="en" initialPreference="en">
        <SettingsModal onClose={vi.fn()} open={true} />
      </I18nProvider>
    )

    const select = await screen.findByRole("combobox", { name: "Language" })
    expect(select).toHaveValue("en")

    await user.selectOptions(select, "vi")

    await waitFor(async () => {
      expect(screen.getByText("Cài đặt")).toBeInTheDocument()
      expect(screen.getByText("Giao diện")).toBeInTheDocument()
      const saved = await fakeBrowser.storage.local.get(
        STORAGE_KEYS.LOCALE_PREFERENCE
      )
      expect(saved[STORAGE_KEYS.LOCALE_PREFERENCE]).toBe("vi")
    })
  })
})
