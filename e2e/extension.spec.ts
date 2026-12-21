import { expect, test } from "./fixtures"

test.describe("Heta extension E2E smoke suite", () => {
  test("boots MV3 service worker and renders popup without runtime errors", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    expect(serviceWorker.url()).toContain(extensionId)

    const popupPage = await context.newPage()
    const errors: string[] = []
    popupPage.on("pageerror", (err) => errors.push(err.message))

    await popupPage.goto(`chrome-extension://${extensionId}/popup.html`)
    await expect(popupPage.locator("#heta-popup-root")).toBeVisible()
    await expect(popupPage.getByText("Heta - Tab Helper")).toBeVisible()
    await expect(
      popupPage.getByRole("button", { name: "Batch", exact: true })
    ).toBeVisible()

    expect(errors).toEqual([])
    await popupPage.close()
  })

  test("persists active tab in local storage and reads legacy JSON-stringified Plasmo values", async ({
    context,
    extensionId,
    serviceWorker
  }) => {
    const popupPage = await context.newPage()
    await popupPage.goto(`chrome-extension://${extensionId}/popup.html`)

    await popupPage.getByRole("button", { name: "Block" }).click()
    await expect(
      popupPage.getByPlaceholder(/Domain or URL to block/i)
    ).toBeVisible()

    await popupPage.reload()
    await expect(
      popupPage.getByPlaceholder(/Domain or URL to block/i)
    ).toBeVisible()

    // Seed a legacy JSON-stringified value matching @plasmohq/storage format
    await serviceWorker.evaluate(async () => {
      await chrome.storage.local.set({
        activeTab: JSON.stringify("redirect")
      })
    })

    await popupPage.reload()
    await expect(popupPage.getByText("Redirect Rules")).toBeVisible()
    await popupPage.close()
  })

  test("blocks matching URL via DNR dynamic rule and redirects to /blocked.html", async ({
    context,
    extensionId,
    serviceWorker,
    baseUrl
  }) => {
    const popupPage = await context.newPage()
    await popupPage.goto(`chrome-extension://${extensionId}/popup.html`)

    await popupPage.getByRole("button", { name: "Block" }).click()
    await popupPage
      .getByPlaceholder(/Domain or URL to block/i)
      .fill(`*://127.0.0.1:*/blocked-target*`)
    await popupPage.getByRole("button", { name: "Add", exact: true }).click()

    // Wait until DNR dynamic rule is registered
    await expect
      .poll(async () =>
        serviceWorker.evaluate(async () => {
          const rules = await chrome.declarativeNetRequest.getDynamicRules()
          return rules.length
        })
      )
      .toBeGreaterThan(0)

    const targetPage = await context.newPage()
    await targetPage.goto(`${baseUrl}/blocked-target`)

    await expect(targetPage).toHaveURL(
      new RegExp(`^chrome-extension://${extensionId}/blocked\\.html`)
    )
    await expect(targetPage.getByText("Website Blocked")).toBeVisible()

    await targetPage.close()
    await popupPage.close()
  })

  test("locks a tab in Freeze mode and prevents link navigation", async ({
    context,
    extensionId,
    baseUrl
  }) => {
    const popupPage = await context.newPage()
    await popupPage.goto(`chrome-extension://${extensionId}/popup.html`)

    await expect(
      popupPage.getByRole("button", { name: "Batch", exact: true })
    ).toBeVisible()
    await popupPage.keyboard.press("2")
    await expect(
      popupPage.getByRole("button", { name: "Freeze", exact: true })
    ).toBeVisible()

    const pagePromise = context.waitForEvent("page")
    await popupPage.getByTitle("Open in Protected Tab").click()
    await popupPage
      .getByPlaceholder("e.g. https://example.com")
      .fill(`${baseUrl}/page-a`)
    await popupPage.getByRole("button", { name: /Open with Freeze/i }).click()

    const frozenPage = await pagePromise
    await frozenPage.waitForLoadState("domcontentloaded")
    await expect(frozenPage.getByText("Page A")).toBeVisible()

    // Wait briefly so freeze-guard content script finishes fetching initial freeze state
    await frozenPage.waitForTimeout(400)

    await frozenPage.locator("#go-b").click()
    await frozenPage.waitForTimeout(300)

    expect(frozenPage.url()).toBe(`${baseUrl}/page-a`)
    await expect(frozenPage.getByText("Page A")).toBeVisible()

    await frozenPage.close()
    await popupPage.close()
  })
})
