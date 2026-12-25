import fs from "node:fs"
import http from "node:http"
import type { AddressInfo } from "node:net"
import os from "node:os"
import path from "node:path"

import {
  chromium,
  test as base,
  type BrowserContext,
  type Worker
} from "@playwright/test"

const EXTENSION_PATH = path.resolve(process.cwd(), ".output/chrome-mv3")

const resolveChromiumExecutable = (): string | undefined => {
  if (process.env.PW_CHROMIUM_EXECUTABLE) {
    return process.env.PW_CHROMIUM_EXECUTABLE
  }

  const defaultPath = chromium.executablePath()
  if (fs.existsSync(defaultPath)) {
    return undefined
  }

  // Fallback to newest cached Playwright Chromium binary on local machines
  const cacheDir = path.join(os.homedir(), ".cache/ms-playwright")
  if (!fs.existsSync(cacheDir)) {
    return undefined
  }

  const candidates = fs
    .readdirSync(cacheDir)
    .filter((entry) => entry.startsWith("chromium-"))
    .sort()
    .reverse()
    .map((entry) => path.join(cacheDir, entry, "chrome-linux64/chrome"))
    .filter((candidate) => fs.existsSync(candidate))

  return candidates[0]
}

export interface ExtensionFixtures {
  context: BrowserContext
  extensionId: string
  serviceWorker: Worker
  baseUrl: string
}

export const test = base.extend<ExtensionFixtures>({
  baseUrl: async ({}, use) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || "/").split("?")[0]

      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
      if (reqPath === "/page-a") {
        res.end(`<!doctype html>
          <html>
            <head><title>Page A</title></head>
            <body>
              <h1>Page A</h1>
              <a id="go-b" href="/page-b">Go to Page B</a>
            </body>
          </html>`)
        return
      }

      if (reqPath === "/page-b") {
        res.end(`<!doctype html>
          <html>
            <head><title>Page B</title></head>
            <body><h1>Page B</h1></body>
          </html>`)
        return
      }

      if (reqPath === "/blocked-target") {
        res.end(`<!doctype html>
          <html>
            <head><title>Blocked Target</title></head>
            <body><h1>Should Be Blocked</h1></body>
          </html>`)
        return
      }

      res.end("<!doctype html><html><body><h1>OK</h1></body></html>")
    })

    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve())
    })

    const address = server.address() as AddressInfo
    await use(`http://127.0.0.1:${address.port}`)

    await new Promise<void>((resolve, reject) => {
      server.closeAllConnections?.()
      server.close((err) => (err ? reject(err) : resolve()))
    })
  },

  context: async ({}, use) => {
    if (!fs.existsSync(EXTENSION_PATH)) {
      throw new Error(
        `Missing extension build at ${EXTENSION_PATH}. Run "pnpm build:chrome" first.`
      )
    }

    const executablePath = resolveChromiumExecutable()
    const context = await chromium.launchPersistentContext("", {
      channel: "chromium",
      headless: true,
      executablePath,
      args: [
        `--disable-extensions-except=${EXTENSION_PATH}`,
        `--load-extension=${EXTENSION_PATH}`,
        "--no-sandbox"
      ]
    })

    await use(context)
    await context.close()
  },

  serviceWorker: async ({ context }, use) => {
    let [worker] = context.serviceWorkers()
    if (!worker) {
      worker = await context.waitForEvent("serviceworker", { timeout: 15_000 })
    }
    await use(worker)
  },

  extensionId: async ({ serviceWorker }, use) => {
    const extensionId = serviceWorker.url().split("/")[2]
    if (!extensionId) {
      throw new Error(
        `Could not determine extensionId from service worker URL: ${serviceWorker.url()}`
      )
    }
    await use(extensionId)
  }
})

export { expect } from "@playwright/test"
