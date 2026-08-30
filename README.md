# Heta - Tab Helper (Plasmo Migration)

Heta là tiện ích trình duyệt hỗ trợ quản lý tab/URL với các nhóm tính năng:

- Batch URL Generator
- URL Extractor
- Domain Blocker
- URL Redirect Rules
- Instance Manager
- Profile Manager
- URL Editor

## Migration Summary

Source cũ ở `old-src` (Vite + JavaScript + MUI) đã được dời sang source mới Plasmo theo các mục tiêu:

- Chuyển JavaScript sang TypeScript strict.
- Chuyển MUI sang Tailwind CSS.
- Tổ chức lại theo kiến trúc feature-first.
- Tạo unified UI component layer tập trung trong `src/ui` để giảm boilerplate class Tailwind tại các màn hình tính năng.
- Build thành công cho Chrome, Edge, Firefox (Manifest V3).

## New Architecture (Feature-First)

```text
src/
   app/
      popup/
         PopupApp.tsx

   core/
      browser/      # chrome tabs + declarativeNetRequest adapters
      constants/    # tab ids, app constants, instance constants
      storage/      # typed storage layer
      types/        # shared TS types
      utils/        # id/date helpers

   features/
      batch-url/
      extractor/
      block-site/
      redirect/
      instances/
      profiles/
      url-editor/

   ui/             # reusable unified UI primitives
   styles/         # Tailwind global styles

   popup.tsx       # Plasmo popup entry
```

## Mapping Old Source -> New Source

- Old `old-src/src/utils/*` -> New `src/core/*` + `src/features/*/*Service.ts`
- Old `old-src/src/tabs/*` -> New `src/features/*/*Feature.tsx`
- Old `old-src/src/components/*` -> New unified primitives trong `src/ui/*`
- Old app shell `old-src/src/App.jsx` -> New `src/app/popup/PopupApp.tsx`

## Tech Stack

- Plasmo
- React 18
- TypeScript 5
- Tailwind CSS 3
- clsx + tailwind-merge

## Development

```bash
pnpm install
pnpm dev:chrome
```

## Build Targets

```bash
pnpm build:chrome
pnpm build:edge
pnpm build:firefox
```

Artifacts được tạo tại:

- `build/chrome-mv3-prod`
- `build/edge-mv3-prod`
- `build/firefox-mv3-prod`

## Packaging Targets

```bash
pnpm package:chrome
pnpm package:edge
pnpm package:firefox
```

## Notes

- Source cũ được giữ nguyên trong `old-src` để đối chiếu hành vi.
- Dynamic rules (block + redirect) đã tách dải ID để tránh ghi đè nhau.
- Nếu VS Code báo cảnh báo `Unknown at rule @tailwind`, đây là cảnh báo CSS lint của editor, không ảnh hưởng build Plasmo.
