import { afterEach, beforeEach, vi } from "vitest"
import { fakeBrowser } from "wxt/testing/fake-browser"

const hasDom = typeof document !== "undefined"

if (hasDom) {
  await import("@testing-library/jest-dom/vitest")
}

beforeEach(() => {
  fakeBrowser.reset()
  vi.stubGlobal("chrome", fakeBrowser)
  vi.stubGlobal("browser", fakeBrowser)
})

afterEach(async () => {
  if (hasDom) {
    const { cleanup } = await import("@testing-library/react")
    cleanup()
  }
})
