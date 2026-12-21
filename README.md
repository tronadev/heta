# Heta - Tab Helper

Heta is a Manifest V3 browser extension for tab/URL manipulation and workspace organization, targeting Chrome, Edge, and Firefox.

## Features

**Workspace**
- **Batch URL** — Generate URL lists from patterns, open all or in batches (Normal, Anti-Redirect, or Freeze mode), and send URLs to instances or block rules.
- **URL Extractor** — Filter and select open tabs, format output with custom templates, preview, copy, or download.
- **Block Site** — Block domains and URL paths using dynamic `declarativeNetRequest` rules with a theme-aware `/blocked.html` page.
- **Redirect** — Redirect matching URL patterns to target URLs via dynamic `declarativeNetRequest` rules.
- **Instances** — Save, restore, append, push, and pop browser tab snapshots with optional context menu linking.
- **Profiles** — Save, switch, import, and export selective extension configurations as JSON.

**Active Tab**
- **Freeze Tab** — Protect tabs in **Freeze** mode (strict navigation lock) or **Anti-Redirect** mode (blocks automatic redirects while allowing user clicks).
- **URL Editor** — Decompose, edit scheme/host/port/path/query/fragment, preview, copy, and apply URLs to the active tab.

**Appearance**
- Flat design system with **System / Light / Dark** theme options synced across the popup and blocked page.

## Architecture (Feature-First)

```text
src/
├── app/
│   ├── blocked/        # Theme-aware /blocked.html page
│   └── popup/          # PopupApp shell, toolbar, and modals
├── core/
│   ├── assets/         # Shared asset exports
│   ├── browser/        # Cross-browser API adapters (tabs, DNR, context menus, freeze badge)
│   ├── constants/      # App constants, tabs, shortcuts, links, attributions
│   ├── storage/        # Typed chrome.storage.local wrapper & hooks
│   ├── theme/          # System/Light/Dark resolver, zero-FOUC cache & useTheme hook
│   ├── types/          # Shared TypeScript interfaces
│   └── utils/          # Pure URL, ID, and date helpers
├── entrypoints/
│   ├── background.ts
│   ├── freeze-guard.content.ts
│   ├── blocked/
│   └── popup/
├── features/
│   ├── batch-url/
│   ├── block-site/
│   ├── extractor/
│   ├── freeze-tab/
│   ├── instances/
│   ├── profiles/
│   ├── redirect/
│   └── url-editor/
├── styles/
│   └── globals.css     # Tailwind CSS v4 @theme tokens & dark variant
└── ui/                 # Flat UI primitives (Button, IconButton, Modal, Tabs, etc.)
```

## Tech Stack

- **Framework:** [WXT](https://wxt.dev/) (Vite 8)
- **UI:** React 18, TypeScript 5, Tailwind CSS 4 (`@tailwindcss/vite`), `lucide-react`, `clsx`, `tailwind-merge`
- **Testing:** Vitest, Testing Library, `happy-dom`, Playwright (E2E)

## Development

```bash
pnpm install
pnpm dev:chrome   # Chrome
pnpm dev:edge     # Edge
pnpm dev:firefox  # Firefox (MV3)
```

## Build & Package

```bash
pnpm build:chrome
pnpm build:edge
pnpm build:firefox
```

Build outputs are generated at:

- `.output/chrome-mv3`
- `.output/edge-mv3`
- `.output/firefox-mv3`

Create distributable zip archives:

```bash
pnpm package:chrome
pnpm package:edge
pnpm package:firefox
```

## Verification

```bash
pnpm check        # wxt prepare, typecheck, lint, unit/integration tests
pnpm verify       # check + all 3 target builds + scripts/verify-build.mjs
pnpm test:e2e     # Playwright E2E smoke suite against .output/chrome-mv3
```

## Notes

- Dynamic `declarativeNetRequest` rule IDs are strictly partitioned by feature:
  - Block Site: `10000–19999`
  - Redirect: `20000–29999`
  - Freeze Tab (session rules): `30000–39999`
- `src/core/storage/extensionStorage.ts` preserves backward compatibility when reading legacy JSON-stringified values from earlier versions.
