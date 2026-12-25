# Design Language Specification

## 1. Philosophy

Heta uses a **Flat, Utility-First Design System** tailored for a compact `520×590` browser extension popup and a full-viewport `/blocked.html` page.

Core principles:
- **Crisp flat hierarchy**: surfaces separate through 1px semantic borders and subtle tonal contrast rather than heavy elevation shadows (shadows are reserved for floating popovers, modals, and toasts).
- **Compact density**: tight spacing (`px-2.5 py-2` content viewport, `text-xs` / `11px` utility metadata) maximizes scannable rows without visual clutter.
- **Zero-FOUC theming**: System / Light / Dark modes resolve synchronously before React mounts via a `localStorage` cache (`heta:themePreference`) and toggle `:root.dark` + `data-theme` + `color-scheme`.
- **Zero font bundle overhead**: relies strictly on OS-native sans-serif and monospace stacks.

---

## 2. Color Tokens & Semantic Palette

Defined in [`src/styles/globals.css`](../src/styles/globals.css) using Tailwind CSS v4 `@theme` mapped to CSS custom properties:

| Semantic Token | Tailwind Class | Light (`:root`) | Dark (`:root.dark`) | Role |
| :--- | :--- | :--- | :--- | :--- |
| `--heta-bg` | `bg-heta-bg` | `#f8fafc` | `#0b1117` | Outer canvas, modal footers, blocked page backdrop |
| `--heta-surface` | `bg-heta-surface` | `#ffffff` | `#111822` | Primary cards, popup body, modal panels |
| `--heta-surface-subtle` | `bg-heta-surface-subtle` | `#f1f5f9` | `#182230` | Input wells, subtle pills, secondary containers |
| `--heta-surface-hover` | `bg-heta-surface-hover` | `#e2e8f0` | `#1f2b3a` | Interactive hover surfaces |
| `--heta-text` | `text-heta-text` | `#0f172a` | `#f1f5f9` | Primary headings & body copy |
| `--heta-text-secondary` | `text-heta-text-secondary` | `#334155` | `#cbd5e1` | Secondary labels & metadata |
| `--heta-muted` | `text-heta-muted` | `#64748b` | `#94a3b8` | Placeholders, helper text, inactive icons |
| `--heta-border` | `border-heta-border` | `#e2e8f0` | `#243041` | Standard 1px structural dividers & borders |
| `--heta-border-subtle` | `border-heta-border-subtle` | `#f1f5f9` | `#1b2533` | Inner row separators |
| `--heta-primary` | `bg-heta-primary` | `#0f766e` | `#0d9488` | Brand Teal — primary actions, active tabs |
| `--heta-primary-strong` | `bg-heta-primary-strong` | `#115e59` | `#0f766e` | Primary hover/active state |
| `--heta-primary-soft` | `bg-heta-primary-soft` | `#f0fdfa` | `rgba(20, 184, 166, 0.14)` | Soft teal tint for active selections & highlights |
| `--heta-accent` | `text-heta-accent` | `#0f766e` | `#2dd4bf` | High-contrast teal icons & links |
| `--heta-secondary` | `bg-heta-secondary` | `#ea580c` | `#ea580c` | Orange — secondary emphasized CTA |
| `--heta-secondary-strong` | `bg-heta-secondary-strong` | `#c2410c` | `#c2410c` | Secondary hover state |
| `--heta-danger` | `bg-heta-danger` | `#dc2626` | `#dc2626` | Destructive actions & error states |
| `--heta-danger-strong` | `bg-heta-danger-strong` | `#b91c1c` | `#b91c1c` | Danger hover state |

### Domain Accent Tones
- **Freeze Mode**: Amber / Orange (`#f97316` toolbar badge `"F"`, amber UI tone).
- **Anti-Redirect Mode**: Violet (`#8b5cf6` toolbar badge `"A"`, violet UI tone).
- **Blocked Page / Danger**: Rose (`rose-500` / `rose-600`) for shield alerts and matched blocked targets.

---

## 3. Typography, Geometry & Motion

### Typography
- **Sans (`--font-sans`)**: `system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`
- **Mono (`--font-mono`)**: `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace` — used for URLs, domain rules, query parameters, templates (`<url>`, `{id}`), and numeric counts.

### Popup Viewport Geometry
Enforced in `src/styles/globals.css` (`.popup-mode`, `#heta-popup-root`):
- Fixed dimensions: **`520px × 590px`**, `overflow: hidden` on the root frame.
- Flex column layout:
  1. `PopupToolbar` (top bar: brand + mode switcher + Donate / Shortcuts / Settings / About icon buttons).
  2. `Tabs` bar (filtered to the active mode's tool tabs, with prev/next group chevron buttons).
  3. Scrollable feature viewport (`flex-1 min-h-0 overflow-y-auto px-2.5 py-2`).

### Border Radius Scale (Crisp Flat)
| Token | Value | Typical Usage |
| :--- | :--- | :--- |
| `--radius-xs` / `--radius-sm` | `2px` (`0.125rem`) | Inline code badges, tiny tags |
| `--radius-md` | `3px` (`0.1875rem`) | Compact checkboxes, micro controls |
| `--radius-lg` | `4px` (`0.25rem`) | Buttons, inputs, list items |
| `--radius-xl` | `6px` (`0.375rem`) | Modals, popovers, cards |
| `--radius-2xl` | `8px` (`0.5rem`) | Blocked page hero card |

### Motion Tokens
- `animate-fade-in`: `150ms ease-out` (modal backdrops, subtle reveals)
- `animate-pop-in`: `150ms cubic-bezier(0.16, 1, 0.3, 1)` (modals, popovers scaling from `0.95 → 1`)
- `animate-slide-down`: `200ms cubic-bezier(0.16, 1, 0.3, 1)` (toasts, banners sliding from `-0.5rem → 0`)

---

## 4. UI Primitive Library (`src/ui/`)

All reusable components live in `src/ui/` and are re-exported from [`src/ui/index.ts`](../src/ui/index.ts).

| Category | Primitives |
| :--- | :--- |
| **Buttons & Controls** | `Button` (`primary` \| `secondary` \| `ghost` \| `danger`, sizes `sm` \| `md`), `IconButton`, `CopyButton`, `AddWithBulkButton`, `SegmentedSwitch`, `SwitchToggle`, `Checkbox` |
| **Inputs & Forms** | `Input`, `Textarea` |
| **Layout & Display** | `Card`, `Tabs`, `Badge`, `Alert`, `EmptyState`, `StatCapsule` (compact icon + count capsule with detailed popover) |
| **List Management** | `SortFilterButton` (icon-headed Sort/Status popover), `BulkSelectButton`, `BulkActionsButton`, `formatBulkAddSummary` |
| **Overlays & Feedback** | `Modal`, `ModalHeader`, `ModalFooter`, `ConfirmDialog` (`ConfirmProvider`), `OutputPreviewModal`, `Toast` (`ToastProvider`) |
| **Hooks & Utilities** | `cn` (`clsx` + `tailwind-merge`), `useDialog`, `useKeyboardShortcuts`, `useMultiSelect`, `useTransientFlag` |

---

## 5. UX & Interaction Conventions

- **Modal dismissal key (`\``)**: Browser extension popups immediately close the entire popup when pressing `Escape`. Therefore, `Modal` binds the **backtick (`\``)** key in capture phase so users can dismiss dialogs without closing the popup.
- **Non-spammy feedback**: Routine local toggles, inline edits, and copies use direct visual feedback (transient icon/state switches via `useTransientFlag` or `CopyButton`) instead of noisy toasts. Toasts are reserved for multi-item operations, cross-feature handoffs, async errors, and destructive confirmations.
- **Compact status headers**: Feature headers use `StatCapsule` (icon + numeric count + hover/click detail popover) to keep horizontal header rows clean even with long localized labels across 10 languages.
- **Icons**: Exclusively from `lucide-react` at `h-3.5 w-3.5` (inline controls) or `h-4 w-4` (toolbar/tab icons).
