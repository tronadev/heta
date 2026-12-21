# Heta Project Guidelines & Agent Instructions

This repository is **Heta - Tab Helper**, a browser extension for tab/URL manipulation and workspace organization built with **WXT (Vite) + React 18 + TypeScript + Tailwind CSS** (Manifest V3).

## Key Tech Stack & Architectural Principles

1. **Framework & Runtime**: WXT (Vite) targeting Chrome, Edge, and Firefox (MV3).
2. **Architecture**: Feature-First architecture with clean separation:
   - `src/entrypoints/`: WXT entrypoints (`popup`, `blocked`, `background`, `freeze-guard.content`).
   - `src/core/`: Browser API adapters (`tabs`, `declarativeNetRequest`), typed storage, shared types, and utilities.
   - `src/features/`: Independent feature modules (`batch-url`, `block-site`, `extractor`, `instances`, `profiles`, `redirect`, `url-editor`). Each feature encapsulates its own UI, service, and types.
   - `src/ui/`: Unified flat design primitives (`Button`, `IconButton`, `Input`, `Card`, `Modal`, `ModalHeader`, `ModalFooter`, `Tabs`, `Alert`, `Badge`, `Checkbox`, `Textarea`, `SegmentedSwitch`, `SwitchToggle`, `cn`).
   - `src/app/`: Application shell & layout container.
3. **Styling**: Tailwind CSS 4 (`@tailwindcss/vite`, `@theme` tokens in `src/styles/globals.css`) with `clsx` and `tailwind-merge` (`cn`). Avoid ad-hoc inline styles; always use or extend `src/ui` primitives.
4. **Browser APIs & Rules**:
   - Dynamic Net Request (DNR) rule IDs are strictly partitioned by feature range (e.g., Block Site: 10,000–19,999, Redirect: 20,000–29,999) to prevent collision.
   - Always wrap Chrome/Browser APIs in `src/core/browser/` adapters for cross-browser safety.

## Agent Working Rules

- Always verify TypeScript strict compliance before completing tasks.
- Keep popup performance fast and bundle size compact (avoid heavy external dependencies).
- When modifying or adding features, refer to the skills in `.agents/skills/` and rules in `.agents/rules/`.
