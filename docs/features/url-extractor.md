# URL Extractor — Technical Flow

## 1. Module Structure
- `src/features/extractor/ExtractorFeature.tsx` — Open-tab listing, filter/multi-select, preview, copy, and download UI
- `src/features/extractor/exportFormatService.ts` — Template parameter registry, validation, and record formatting
- `src/features/extractor/components/ExportFormatDialog.tsx` — Custom template editor & placeholder reference dialog

## 2. State & Persistence
- `currentState.exportFormat`: persisted template string (shared with Profiles `extractor` scope).
- Tab list is queried live from the active browser window on demand via `queryCurrentWindowHttpTabs()` (`src/core/browser/tabsApi.ts`).

## 3. Execution Flow

```mermaid
flowchart LR
  Query["queryCurrentWindowHttpTabs()\n(http/https, sorted by index)"] --> Select["Filter & Multi-Select\n(useMultiSelect)"]
  Template["currentState.exportFormat"] --> Validate["validateTemplate()\ncheck <...> tokens"]
  Validate -->|"Valid"| Format["processFormat(template, tabs)"]
  Select --> Format
  Format --> Preview["OutputPreviewModal"]
  Format --> Copy["Clipboard Copy"]
  Format --> Download["downloadTextFile()"]
```

## 4. Supported Template Placeholders (`FORMAT_PARAMETERS`)

| Token | Output | Notes |
| :--- | :--- | :--- |
| `<id>` | `1`, `2`, `3`, ... | 1-based index of selected tab |
| `<idp>` | `01`, `02`, `03`, ... | Zero-padded (`padStart(2, "0")`) |
| `<url>` | Full tab URL | Exact `tab.url` |
| `<urlo>` | URL origin | `new URL(url).origin` (fallback to raw URL on parse error) |
| `<urlp>` | Origin + pathname | Strips default ports (`:80` for `http:`, `:443` for `https:`), omits query & hash |
| `<name>` | Tab title | Falls back to `"Untitled"` if empty |

### Template Validation (`validateTemplate`)
- Rejects empty templates (`extractor.validation.empty`).
- Extracts all `<...>` substrings and rejects any token not in `FORMAT_PARAMETERS` (`extractor.validation.unsupportedParams`).
