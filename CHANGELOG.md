# Changelog

All notable changes to Heta: Tab Helper will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.0] - 2026-12-25

### Added

- **Cross-Browser MV3 Support:** Official build and packaging targets for Chrome, Edge, and Firefox MV3 (with Gecko ID `heta@tronadev.com`, `strict_min_version: "113.0"`, and `data_collection_permissions: { required: ["none"] }`).
- **Freeze Tab & Anti-Redirect Guard:** Protect tabs in strict **Freeze** mode or **Anti-Redirect** mode (blocks automatic redirects while allowing user-initiated navigation) using a `document_start` content script, session `declarativeNetRequest` rules, toolbar badges, two-phase protected tab launch, editable locked URLs, and **Unlock All**.
- **Multi-Language Support (i18n):** Localized UI and native manifest strings across 10 languages (`en`, `vi`, `ja`, `ko`, `zh-CN`, `zh-TW`, `ru`, `fr`, `de`, `es`) powered by `rosetta` with live language switching and lazy-loaded locale chunks.
- **Appearance & Dark Mode:** Added **System / Light / Dark** theme options synced across the popup and `/blocked.html`.
- **Blocked Page (`/blocked.html`):** Theme-aware page shown for blocked main-frame requests with target/rule details and quick navigation back to Block Site rules.
- **Context Menus:** Configurable cascading, flat, or hidden right-click menus for linked instances (`Add`, `Push`, `Pop`), tab protection, opening links or selected URLs in protected tabs, and optional diagnostics.
- **Global Keyboard Shortcuts:** Registered `manifest.commands` (`Alt+Shift+H` to open popup, `Alt+Shift+F` to toggle Freeze protection) with a live **Extension** tab in the Keyboard Shortcuts modal and browser shortcut settings link (including native `commands.openShortcutSettings()` on Firefox).
- **Instances Enhancements:** Tab Groups snapshot and restore (`tabGroups` permission, optional on Firefox MV3), 4 open modes (`Replace`, `Append`, `Tab Group`, `New Window`), and context-menu tab linking.
- **Batch URL Modes & Handoff:** Open generated URLs in `Normal`, `Anti-Redirect`, or `Freeze` mode, and send URLs directly to Instances or Block Site.
- **Block Site & Redirect Enhancements:** Sort/filter popovers, bulk actions, URL path/wildcard blocking, Redirect `preservePath` regex rules, and optional temporary redirect badge indicator.
- **URL Editor Cleaner:** Conditional **Clean URL** action that strips tracking and noise parameters on supported sites, plus Freeze-aware URL application.
- **Profiles Enhancements:** Selective configuration scopes, snapshot update action, and backward-compatible import for `v1.1.0` profile exports.
- **Automatic v1.1 → v2.0 Storage Migration:** Versioned migration engine running on install/startup to upgrade legacy top-level rule keys, `instanceAppendMode`, instance icons/colors, and profile instance wrappers.
- **Toolbar Modals & Popovers:** Modular Settings modal, Keyboard Shortcuts modal, About modal with attributions, and compact Donate popover.
- **Automated Verification & CI:** Strict TypeScript checking, ESLint, Vitest unit/integration tests, Playwright E2E smoke tests, `verify-i18n`, `verify-build`, and GitHub Actions CI/release workflows.

### Changed

- **Display Name:** Updated the extension display name from **Heta - Tab Helper** to **Heta: Tab Helper** across the manifest, UI, and localized titles.
- **Framework & Design System:** Rebuilt from Vite 5 + JavaScript + Material UI to **WXT (Vite 8) + TypeScript + Tailwind CSS v4** with a lightweight flat UI component library (`src/ui/`).
- **Popup Navigation:** Reorganized tools into two modes (**Workspace** and **Active Tab**) with keyboard navigation (`1`, `2`, `Q`, `W`).
- **DNR Rule ID Partitioning:** Partitioned rule IDs by feature (`Block Site: 10000–19999`, `Redirect: 20000–29999`, `Freeze Tab session: 30000–39999`) while clearing legacy `v1.1.0` rule IDs (`< 10000` and `>= 100000`).
- **Permissions:** Added `contextMenus`, `webNavigation`, and `tabGroups` (optional on Firefox MV3).
- **Localized Manifest Metadata:** Switched manifest `name`, `description`, and command descriptions to `__MSG_*__` entries within Chrome/Edge 132-character and Edge/Firefox 45-character store limits.

### Removed

- Removed Material UI (`@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled`) and `localforage` dependencies.
- Removed legacy `vite.config.js` and `deploy.bat` scripts.

### Security

- Tightened `host_permissions` from `<all_urls>` to explicit `http://*/*` and `https://*/*`.
- Blocked unsafe URL schemes when applying URLs in URL Editor and opening tabs.
- Privacy-gated context menu URL inspection so `window.getSelection()` and page URLs are only read when Diagnostics is enabled in Settings.

## [1.1.0] - 2025-10-17

### Added

- **URL Extractor**: Two new export format parameters

  - `<urlo>` - Extract URL origin (scheme://host:port) following CORS/security standards
  - `<urlp>` - Extract URL path (origin + pathname without query parameters or fragments)
  - Smart default port removal: automatically removes port 80 for HTTP and 443 for HTTPS
  - Updated parameter documentation with examples in the format template selector

- **Instance Manager**: New append mode state persistence

  - Instance now remembers whether tabs were last opened in "Replace" or "Append" mode
  - Users can continue working in the same mode when reopening instances
  - Improved workflow consistency for tab management

- **URL Editor**: New feature for batch URL transformation

  - Edit and transform multiple URLs using find & replace functionality
  - Efficient bulk operations for URL modification
  - Streamlined interface for quick URL updates

### Fixed

- **Profile Management**: Resolved critical data persistence issue
  - Instance manager state (including last saved time, last opened time, and mode preferences) was not being saved when exporting/importing profiles
  - Now properly saves and restores complete instance data with profile operations
  - Users can backup and restore full extension state without losing instance history

### Changed

- **URL Extractor**: Enhanced available parameters display
  - Added new parameters to the parameters help dialog
  - Improved documentation and examples for each export format option

## [1.0.1] - 2025-10-08

### Added

- **Initial Release** - Core features for tab and URL management
  - **Batch URL Generator**: Generate multiple URLs from patterns using `{id}` or `{idp}` (zero-padded) placeholders with configurable start/end ranges
  - **URL Extractor**: Export current window tabs with customizable templates using placeholders like `<id>`, `<idp>`, `<url>`, and `<name>`
  - **Domain Blocker**: Block and unblock websites using Chrome's `declarativeNetRequest` API with support for bulk domain operations
  - **URL Redirects**: Create, edit, and delete URL redirect rules with wildcard support and bulk import capability
  - **Profile Manager**: Create, load, delete, and rename profiles to save and restore extension settings and states

### Features

- Batch URL processing with configurable batch sizes to avoid browser overload
- Real-time preview of formatted output in URL Extractor
- Bulk domain operations with success/failure feedback
- Import/Export profiles in JSON format supporting multiple profiles at once
- Material-UI based responsive interface
- Chrome Storage API integration for persistent data storage
- Manifest V3 compliant extension architecture
