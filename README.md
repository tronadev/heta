<div align="center">
  <img src="https://cdn.tronadev.com/apps/heta/icon.webp" alt="Heta" width="72" height="72" />
  <h1>Heta: Tab Helper</h1>
  <p><strong>Manage browser tab sessions and URLs in one focused workspace.</strong></p>

  <p>
    <a href="./CHANGELOG.md"><img src="https://img.shields.io/badge/version-2.0.0-0f766e.svg" alt="Version 2.0.0" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-0ea5e9.svg" alt="License Apache-2.0" /></a>
    <img src="https://img.shields.io/badge/Manifest-V3-2563eb.svg" alt="Manifest V3" />
    <img src="https://img.shields.io/badge/Browsers-Chrome%20%7C%20Edge%20%7C%20Firefox-16a34a.svg" alt="Chrome, Edge, Firefox" />
    <img src="https://img.shields.io/badge/Locales-10-7c3aed.svg" alt="10 Locales" />
  </p>

  <p>
    <a href="https://www.tronadev.com/apps/heta">Website</a> ·
    <a href="https://www.tronadev.com/apps/heta/changelog">Changelog</a> ·
    <a href="./docs/README.md">Documentation</a> ·
    <a href="https://github.com/tronadev/heta/releases">Releases</a>
  </p>

  <img src="https://cdn.tronadev.com/apps/heta/marquee_promo-1400x560.webp" alt="Heta: Tab Helper Banner" width="100%" />
</div>

> Open, export, organize, protect, and route tabs with custom local rules. Built with WXT, React 18, TypeScript, and Tailwind CSS v4. 100% local-first with zero tracking.

---

## ✨ Features

### Workspace Mode
| Feature | What it does |
| :--- | :--- |
| **Batch URL** | Generate URL lists from patterns (`{id}`, `{idp}`), open in chunks (Normal, Anti-Redirect, or Freeze), or hand off to Instances / Block Site. |
| **URL Extractor** | Filter open tabs and export them with custom templates (`<id>`, `<url>`, `<urlo>`, `<urlp>`, `<title>`). |
| **Block Site** | Block domains and URL paths with dynamic `declarativeNetRequest` rules, bulk actions, and a theme-aware `/blocked.html` page. |
| **Redirect** | Route matching URL patterns to target URLs with `preservePath` regex rules and optional redirect badge. |
| **Instances** | Save and restore browser tab sessions & Tab Groups (`Replace`, `Append`, `Tab Group`, `New Window`) with right-click linking. |
| **Profiles** | Snapshot, switch, export, and import selective configuration scopes (including `v1.1.0` JSON compatibility via a dedicated import tab). |

### Active Tab Mode
| Feature | What it does |
| :--- | :--- |
| **Freeze Tab** | Lock tabs in strict **Freeze** mode or **Anti-Redirect** mode (blocks automatic redirects while allowing user clicks), with editable locked URLs. |
| **URL Editor** | Edit URL components, clean tracking parameters on supported sites, preview, copy, and apply back to the active tab (Freeze-aware). |

### Experience & Platform
- **10 Languages:** `en`, `vi`, `ja`, `ko`, `zh-CN`, `zh-TW`, `ru`, `fr`, `de`, `es` with live switching and lazy-loaded locale chunks.
- **System / Light / Dark Theme:** Synced across the popup, blocked page, and profile import page.
- **Shortcuts & Context Menus:** In-popup navigation (`1`, `2`, `Q`, `W`), global hotkeys (`Alt+Shift+H`, `Alt+Shift+F`), and configurable right-click menus.
- **Seamless Upgrade:** Automatic `v1.1.0` → `v2.0.0` storage migration on install/startup.

---

## 📸 Screenshots

<div align="center">
  <table>
    <tr>
      <td align="center" width="33%"><img src="https://cdn.tronadev.com/apps/heta/scr-feature-batch.webp" alt="Batch URL" /><br /><sub><b>Batch URL</b></sub></td>
      <td align="center" width="33%"><img src="https://cdn.tronadev.com/apps/heta/scr-feature-block.webp" alt="Block Site" /><br /><sub><b>Block Site</b></sub></td>
      <td align="center" width="33%"><img src="https://cdn.tronadev.com/apps/heta/scr-feature-redirect.webp" alt="Redirect" /><br /><sub><b>Redirect</b></sub></td>
    </tr>
    <tr>
      <td align="center" width="33%"><img src="https://cdn.tronadev.com/apps/heta/scr-feature-instance.webp" alt="Instances" /><br /><sub><b>Instances</b></sub></td>
      <td align="center" width="33%"><img src="https://cdn.tronadev.com/apps/heta/scr-feature-profile.webp" alt="Profiles" /><br /><sub><b>Profiles</b></sub></td>
      <td align="center" width="33%"><img src="https://cdn.tronadev.com/apps/heta/scr-feature-freeze.webp" alt="Freeze Tab" /><br /><sub><b>Freeze Tab</b></sub></td>
    </tr>
    <tr>
      <td align="center" width="33%"><img src="https://cdn.tronadev.com/apps/heta/scr-feature-url_editor.webp" alt="URL Editor" /><br /><sub><b>URL Editor</b></sub></td>
      <td align="center" width="33%"><img src="https://cdn.tronadev.com/apps/heta/scr-settings-dark.webp" alt="Settings (Dark Mode)" /><br /><sub><b>Settings (Dark Mode)</b></sub></td>
      <td align="center" width="33%"><img src="https://cdn.tronadev.com/apps/heta/scr-website_blocked.webp" alt="Blocked Page" /><br /><sub><b>Blocked Page</b></sub></td>
    </tr>
  </table>
</div>

---

## 🛠️ Quick Start

### Install from Release
1. Download the `.zip` archive for Chrome, Edge, or Firefox from [Releases](https://github.com/tronadev/heta/releases).
2. **Chrome / Edge:** Extract the archive, open `chrome://extensions/` (or `edge://extensions/`), enable **Developer mode**, and click **Load unpacked**.
3. **Firefox:** Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on**, and select the `.zip` or `manifest.json`.

### Development & Build
```bash
pnpm install

pnpm dev:chrome        # Dev server (Chrome)
pnpm dev:edge          # Dev server (Edge)
pnpm dev:firefox       # Dev server (Firefox MV3)

pnpm build:chrome      # -> .output/chrome-mv3
pnpm build:edge        # -> .output/edge-mv3
pnpm build:firefox     # -> .output/firefox-mv3

pnpm package:chrome    # -> distributable zip
pnpm package:edge
pnpm package:firefox
```

### Verification
```bash
pnpm check             # wxt prepare, typecheck, lint, verify:i18n, unit tests
pnpm verify            # check + all 3 target builds + scripts/verify-build.mjs
pnpm test:e2e          # Playwright E2E smoke tests (.output/chrome-mv3)
```

---

## 📚 Documentation

Full technical specifications live in [`docs/`](./docs/README.md):

- [Architecture Specification](./docs/ARCHITECTURE.md) : layers, MV3 topology, permissions, and cross-browser matrix
- [Design Language](./docs/DESIGN_LANGUAGE.md) : flat design system, Light/Dark tokens, and `src/ui/` primitives
- [System Flows](./docs/SYSTEM_FLOWS.md) : migrations, DNR partitioning (`10000–39999`), i18n, theme, menus, and shortcuts
- [Store Listing](./docs/STORE_LISTING.md) : permission justifications and store copy (Chrome, Edge, Firefox)
- [Feature Specifications](./docs/features/README.md) : technical flows for all 8 modules

---

## 🧰 Tech Stack

- **Framework:** [WXT](https://wxt.dev/) (Vite 8)
- **UI & i18n:** React 18, TypeScript 5, Tailwind CSS 4, `lucide-react`, `rosetta`
- **Testing:** Vitest, Testing Library, `happy-dom`, Playwright

---

## 💝 Support

If Heta saves you time, consider supporting its development:

<p>
  <a href="https://github.com/sponsors/tronadev"><img src="https://img.shields.io/badge/GitHub%20Sponsors-6e5494?style=for-the-badge&logo=github-sponsors&logoColor=white" alt="GitHub Sponsors" /></a>
  <a href="https://buymeacoffee.com/trongajtt"><img src="https://img.shields.io/badge/Buy%20Me%20A%20Coffee-ffdd00?style=for-the-badge&logo=buy-me-a-coffee&logoColor=black" alt="Buy Me A Coffee" /></a>
</p>

<p>Other options: <a href="https://www.tronadev.com/donate/?vietqr=1">VietQR (VN Bank)</a> · <a href="https://www.tronadev.com/sponsor/">Author Donation Page</a></p>

## 📄 License

Licensed under the [Apache-2.0 License](./LICENSE) by [TronaDev](https://github.com/tronadev).
