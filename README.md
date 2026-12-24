# Heta - Tab Helper

Heta is a Manifest V3 browser extension for tab/URL manipulation and workspace organization, targeting Chrome, Edge, and Firefox.

## Features

**Workspace**
- **Batch URL** — Generate URL lists from patterns, open all or in batches (Normal, Anti-Redirect, or Freeze mode), and send URLs to instances or block rules.
- **URL Extractor** — Filter and select open tabs, format output with custom templates, preview, copy, or download.
- **Block Site** — Block domains and URL paths using dynamic `declarativeNetRequest` rules with sort/filter popovers, bulk actions, and a theme-aware `/blocked.html` page.
- **Redirect** — Redirect matching URL patterns to target URLs via dynamic `declarativeNetRequest` rules with `preservePath` support and optional temporary badge.
- **Instances** — Save, restore (Replace, Append, Tab Group, or New Window), push, and pop browser tab snapshots with Tab Groups support and context menu linking.
- **Profiles** — Save, switch, update snapshots, import (including `v1.1.0` compatibility), and export selective extension configurations as JSON.

**Active Tab**
- **Freeze Tab** — Protect tabs in **Freeze** mode (strict navigation lock) or **Anti-Redirect** mode (blocks automatic redirects while allowing user clicks), with two-phase launch and editable locked URLs.
- **URL Editor** — Decompose, edit scheme/host/port/path/query/fragment, conditionally clean tracking parameters, preview, copy, and apply URLs to the active tab (Freeze-aware).

**Experience & Platform**
- **Multi-Language (i18n)** — 10 locales (`en`, `vi`, `ja`, `ko`, `zh-CN`, `zh-TW`, `ru`, `fr`, `de`, `es`) powered by `rosetta` + native `_locales`, with live switching and lazy-loaded locale chunks.
- **Appearance** — Flat design system with **System / Light / Dark** theme options synced across the popup and blocked page.
- **Keyboard Shortcuts** — In-popup navigation (`1`, `2`, `Q`, `W`) plus global `manifest.commands` (`Alt+Shift+H` popup, `Alt+Shift+F` toggle Freeze) with a live Extension shortcuts tab.
- **Context Menus** — Configurable cascading, flat, or hidden right-click actions for linked instances and tab protection.

## Documentation

Technical specifications are maintained in [`docs/`](./docs/README.md):

- [Architecture Specification](./docs/ARCHITECTURE.md) — Layer boundaries, MV3 runtime topology, permissions, and cross-browser matrix
- [Design Language](./docs/DESIGN_LANGUAGE.md) — Flat design system, Light/Dark tokens, geometry, and `src/ui/` primitives
- [System Flows](./docs/SYSTEM_FLOWS.md) — Startup/migrations, DNR partitioning, storage schema, i18n, theming, context menus, and shortcuts
- [Feature Specifications](./docs/features/README.md) — Detailed technical flows for all 8 Workspace and Active Tab modules

## Architecture (Feature-First)

```text
public/
└── _locales/           # Native WebExtension manifest messages (10 locales)
src/
├── app/
│   ├── blocked/        # Theme-aware /blocked.html page
│   └── popup/          # PopupApp shell, toolbar, popovers, and modals
├── core/
│   ├── assets/         # Shared asset exports
│   ├── browser/        # Cross-browser API adapters (tabs, DNR, commands, context menus, badges)
│   ├── constants/      # App constants, tabs, shortcuts, links, attributions
│   ├── freeze-tab/     # Freeze domain, repository, session state, and background controller
│   ├── i18n/           # rosetta engine, locale registry, and lazy UI/background runtimes
│   ├── instances/      # Shared instance domain, repository, and operations
│   ├── storage/        # Typed chrome.storage.local wrapper, hooks, and v1->v2 migrations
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
├── locales/            # Modular runtime translation dictionaries (10 locales)
├── styles/
│   └── globals.css     # Tailwind CSS v4 @theme tokens & dark variant
└── ui/                 # Flat UI primitives (Button, IconButton, Modal, Tabs, etc.)
```

## Tech Stack

- **Framework:** [WXT](https://wxt.dev/) (Vite 8)
- **UI & i18n:** React 18, TypeScript 5, Tailwind CSS 4 (`@tailwindcss/vite`), `lucide-react`, `rosetta`, `clsx`, `tailwind-merge`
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
pnpm check        # wxt prepare, typecheck, lint, verify:i18n, unit/integration tests
pnpm verify       # check + all 3 target builds + scripts/verify-build.mjs
pnpm verify:i18n  # 10-locale dictionary parity + store manifest length checks
pnpm test:e2e     # Playwright E2E smoke suite against .output/chrome-mv3
```

## Notes

- Dynamic `declarativeNetRequest` rule IDs are strictly partitioned by feature:
  - Block Site: `10000–19999`
  - Redirect: `20000–29999`
  - Freeze Tab (session rules): `30000–39999`
- `src/core/storage/migrations/` automatically upgrades `v1.1.0` storage layouts (legacy top-level keys, instance icons/colors, open mode, and profile wrappers) to `v2.0.0` on install/startup.
- `src/core/storage/extensionStorage.ts` preserves backward compatibility when reading legacy JSON-stringified values.
