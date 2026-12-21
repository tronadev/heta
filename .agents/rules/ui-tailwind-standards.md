---
title: UI and Tailwind CSS Standards
trigger: always_on
---

# UI and Tailwind CSS Standards

## Design System & Unified Primitives

1. **Always use UI Primitives from `src/ui/`**:
   - Do NOT write repetitive Tailwind classes for buttons, text inputs, alerts, cards, or checkboxes directly inside feature views.
   - Use components from `src/ui/`: `Button`, `IconButton`, `Input`, `Card`, `Section`, `Tabs`, `Alert`, `Badge`, `Checkbox`, `Textarea`.
   - Use semantic `heta-*` design tokens defined in `src/styles/globals.css` (`@theme` and `@utility bg-heta-bg`) instead of arbitrary `var(--heta-...)` utilities.
   - If a new generic UI pattern is needed, create it inside `src/ui/` and export it in `src/ui/index.ts`.

2. **Class Merging**:
   - Always merge Tailwind classes using `cn(...)` from `src/ui/cn.ts` (combining `clsx` + `tailwind-merge`).

3. **Popup Dimensions & Scroll Constraints**:
   - Extension popup has physical viewport limitations (typically max width ~800px, max height ~600px).
   - Ensure the main body container in `PopupApp.tsx` has controlled overflow (`overflow-y-auto` or flex containers) and consistent padding.
   - Avoid content breaking out of the extension viewport.

4. **Icons & Visual Language**:
   - Use `lucide-react` for icons with consistent sizing (`size={16}` or `size={18}` for standard actions).
   - Maintain color contrast and clean status indicators (success, warning, error, info).
