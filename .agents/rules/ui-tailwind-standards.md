# UI and Tailwind CSS Standards

## Design System & Flat Design Principles

1. **Always use UI Primitives from `src/ui/`**:
   - Do NOT write repetitive Tailwind classes for buttons, text inputs, alerts, cards, checkboxes, or modal headers/footers directly inside feature views.
   - Use components from `src/ui/`: `Button`, `IconButton`, `Input`, `Card`, `Modal`, `ModalHeader`, `ModalFooter`, `Tabs`, `Alert`, `Badge`, `Checkbox`, `Textarea`, `SegmentedSwitch`, `SwitchToggle`, `EmptyState`.
   - Use semantic `heta-*` design tokens defined in `src/styles/globals.css` (`bg-heta-bg`, `bg-heta-surface`, `bg-heta-surface-subtle`, `text-heta-text`, `text-heta-text-secondary`, `text-heta-muted`, `text-heta-accent`, `border-heta-border`, `divide-heta-border-subtle`) instead of hardcoded light-only colors or arbitrary `var(--heta-...)` utilities.
   - If a new generic UI pattern is needed, create it inside `src/ui/` and export it in `src/ui/index.ts`.

2. **Flat Surface Hierarchy (Avoid Over-Nesting)**:
   - Keep views flat and avoid wrapping lists or forms inside redundant outer bordered containers.
   - Prefer hairline dividers (`divide-y divide-heta-border-subtle`, `border-t border-heta-border`) for simple rows, settings, info dialogs, and lists.
   - Reserve single-layer bordered cards (`InstanceCard`, `ProfileCard`) for rich multi-action entities directly on the main canvas.
   - Reserve drop shadows (`shadow-lg`, `shadow-md`) exclusively for floating overlays (`Modal`, dropdown popovers, `Toast`).
   - Use the crisp `@theme` border-radius scale in `src/styles/globals.css` (`--radius-sm: 2px`, `--radius-md: 3px`, `--radius-lg: 4px`, `--radius-xl: 6px`, `--radius-2xl: 8px`) instead of arbitrary oversized radii.

3. **Dark Mode (`System` / `Light` / `Dark`)**:
   - Dark mode uses Tailwind CSS v4 `@custom-variant dark (&:where(.dark, .dark *));` toggled via `src/core/theme/theme.ts` and `useTheme()`.
   - Both `popup/main.tsx` and `blocked/main.tsx` invoke `applyInitialThemeFromCache()` synchronously before React mounts to prevent white flashes.
   - Any non-token color utility (e.g., teal/amber/violet/rose accents) must include a paired `dark:` variant with sufficient contrast.

4. **Class Merging**:
   - Always merge Tailwind classes using `cn(...)` from `src/ui/cn.ts` (combining `clsx` + `tailwind-merge`).

5. **Popup Dimensions & Scroll Constraints**:
   - Extension popup has physical viewport limitations (520px × 590px).
   - Ensure the main body container in `PopupApp.tsx` has controlled overflow (`overflow-y-auto` or flex containers) and consistent padding.
   - Avoid content breaking out of the extension viewport.

6. **Icons & Visual Language**:
   - Use `lucide-react` for icons with consistent sizing (`h-3.5 w-3.5` or `h-4 w-4` for standard actions).
   - Maintain color contrast and clean status indicators (success, warning, error, info) in both light and dark themes.
