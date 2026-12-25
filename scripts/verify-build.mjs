import fs from "node:fs"
import path from "node:path"

const OUTPUT_DIR = path.resolve(process.cwd(), ".output")

const REQUIRED_PERMISSIONS = [
  "storage",
  "tabs",
  "declarativeNetRequest",
  "contextMenus",
  "webNavigation"
]

const REQUIRED_ICONS = ["16", "32", "48", "64", "128"]

const REQUIRED_LOCALES = [
  "en",
  "vi",
  "ja",
  "ko",
  "zh_CN",
  "zh_TW",
  "ru",
  "fr",
  "de",
  "es"
]

const REQUIRED_FILES = [
  "manifest.json",
  "popup.html",
  "blocked.html",
  "import-profiles.html",
  "background.js",
  "content-scripts/freeze-guard.js",
  ...REQUIRED_LOCALES.map((locale) => `_locales/${locale}/messages.json`),
  ...REQUIRED_ICONS.map((size) => `icons/${size}.png`)
]

const MAX_BACKGROUND_BYTES = 100 * 1024
const FORBIDDEN_BACKGROUND_TOKENS = ["createLucideIcon", "react-dom"]

const targets = [
  { name: "chrome-mv3", browser: "chrome" },
  { name: "edge-mv3", browser: "edge" },
  { name: "firefox-mv3", browser: "firefox" }
]

const errors = []

const assert = (condition, message) => {
  if (!condition) {
    errors.push(message)
  }
}

for (const target of targets) {
  const dir = path.join(OUTPUT_DIR, target.name)
  if (!fs.existsSync(dir)) {
    errors.push(`[${target.name}] Missing build directory: ${dir}`)
    continue
  }

  for (const relPath of REQUIRED_FILES) {
    const fullPath = path.join(dir, relPath)
    assert(
      fs.existsSync(fullPath),
      `[${target.name}] Missing required file: ${relPath}`
    )
  }

  const manifestPath = path.join(dir, "manifest.json")
  if (fs.existsSync(manifestPath)) {
    const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"))
    assert(
      manifest.manifest_version === 3,
      `[${target.name}] Expected manifest_version === 3, got ${manifest.manifest_version}`
    )

    assert(
      manifest.name === "__MSG_extName__",
      `[${target.name}] Expected manifest.name === "__MSG_extName__", got ${manifest.name}`
    )

    assert(
      manifest.description === "__MSG_extDescription__",
      `[${target.name}] Expected manifest.description === "__MSG_extDescription__", got ${manifest.description}`
    )

    assert(
      manifest.default_locale === "en",
      `[${target.name}] Expected default_locale === "en", got ${manifest.default_locale}`
    )

    for (const perm of REQUIRED_PERMISSIONS) {
      assert(
        Array.isArray(manifest.permissions) &&
          manifest.permissions.includes(perm),
        `[${target.name}] Missing permission: ${perm}`
      )
    }

    assert(
      Array.isArray(manifest.host_permissions) &&
        manifest.host_permissions.includes("http://*/*") &&
        manifest.host_permissions.includes("https://*/*"),
      `[${target.name}] Missing required host_permissions`
    )

    for (const size of REQUIRED_ICONS) {
      assert(
        Boolean(manifest.icons?.[size]),
        `[${target.name}] Missing manifest.icons["${size}"]`
      )
    }

    const hasBlockedResource =
      Array.isArray(manifest.web_accessible_resources) &&
      manifest.web_accessible_resources.some(
        (entry) =>
          Array.isArray(entry.resources) &&
          entry.resources.includes("blocked.html")
      )
    assert(
      hasBlockedResource,
      `[${target.name}] Missing blocked.html in web_accessible_resources`
    )

    if (target.browser === "chrome") {
      assert(
        typeof manifest.author === "object" &&
          manifest.author !== null &&
          typeof manifest.author.email === "string" &&
          manifest.author.email.length > 0,
        `[${target.name}] Expected manifest.author object with non-empty email`
      )
    } else {
      assert(
        typeof manifest.author === "string" && manifest.author.length > 0,
        `[${target.name}] Expected manifest.author to be a non-empty string`
      )
    }

    if (target.browser === "firefox") {
      assert(
        Array.isArray(manifest.optional_permissions) &&
          manifest.optional_permissions.includes("tabGroups"),
        `[${target.name}] Missing optional_permission: tabGroups`
      )
      assert(
        manifest.browser_specific_settings?.gecko?.id === "heta@tronadev.com",
        `[${target.name}] Missing or invalid gecko ID`
      )
      assert(
        Array.isArray(manifest.background?.scripts) &&
          manifest.background.scripts.includes("background.js"),
        `[${target.name}] Expected background.scripts to include background.js`
      )
    } else {
      assert(
        Array.isArray(manifest.permissions) &&
          manifest.permissions.includes("tabGroups"),
        `[${target.name}] Missing permission: tabGroups`
      )
      assert(
        manifest.background?.service_worker === "background.js",
        `[${target.name}] Expected background.service_worker === "background.js"`
      )
    }
  }

  const bgPath = path.join(dir, "background.js")
  if (fs.existsSync(bgPath)) {
    const stat = fs.statSync(bgPath)
    assert(
      stat.size <= MAX_BACKGROUND_BYTES,
      `[${target.name}] background.js is ${stat.size} bytes (exceeds ${MAX_BACKGROUND_BYTES})`
    )

    const content = fs.readFileSync(bgPath, "utf8")
    for (const token of FORBIDDEN_BACKGROUND_TOKENS) {
      assert(
        !content.includes(token),
        `[${target.name}] background.js unexpectedly contains "${token}"`
      )
    }
  }
}

if (errors.length > 0) {
  console.error("Build verification failed:")
  for (const err of errors) {
    console.error(`  - ${err}`)
  }
  process.exit(1)
}

console.log(
  `Build verification passed for ${targets.map((t) => t.name).join(", ")}.`
)
