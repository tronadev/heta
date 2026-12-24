# Heta Technical Documentation

Technical specifications for **Heta - Tab Helper** (Manifest V3 browser extension for Chrome, Edge, and Firefox).

## Document Index

| Document | Scope |
| :--- | :--- |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Feature-first architecture, layer boundaries, MV3 runtime topology, cross-browser compatibility, permissions, and build pipeline |
| [DESIGN_LANGUAGE.md](./DESIGN_LANGUAGE.md) | Flat design philosophy, Light/Dark semantic tokens, typography, popup geometry, motion, UI primitives, and interaction patterns |
| [SYSTEM_FLOWS.md](./SYSTEM_FLOWS.md) | System-wide execution flows: startup & v1→v2 storage migration, DNR rule partitioning, storage reactivity, i18n, theming, context menus, and keyboard shortcuts |
| [STORE_LISTING.md](./STORE_LISTING.md) | Single-purpose store listing copy, permission/host justifications, and store asset checklist (Chrome, Edge, Firefox) |
| [features/README.md](./features/README.md) | Overview of Workspace & Active Tab modules and cross-feature handoff flows |

## Feature Technical Specifications

### Workspace Mode
- [Batch URL](./features/batch-url.md) — Pattern generation, chunked tab opening, protection modes, and workspace handoffs
- [URL Extractor](./features/url-extractor.md) — Open-tab selection, template formatting, preview, copy, and download
- [Block Site](./features/block-site.md) — Normalization, dynamic DNR rule compilation (`10000–19999`), and `/blocked.html` interception
- [Redirect](./features/redirect.md) — Dynamic redirect & `preservePath` regex rules (`20000–29999`) and temporary redirect badge
- [Instances](./features/instances.md) — Window & Tab Group snapshots, restore modes, optional Firefox `tabGroups` flow, and context-menu linking
- [Profiles](./features/profiles.md) — Selective configuration scopes, atomic apply, and `v1.1.0`-compatible JSON import/export

### Active Tab Mode
- [Freeze Tab & Anti-Redirect](./features/freeze-tab.md) — Multi-layer navigation lock (content script + session DNR `30000–39999` + `webNavigation`), two-phase launch, and reconciliation
- [URL Editor](./features/url-editor.md) — URL decomposition, conditional site & global tracking cleaner, and Freeze-aware tab updates
