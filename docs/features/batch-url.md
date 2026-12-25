# Batch URL — Technical Flow

## 1. Module Structure
- `src/features/batch-url/BatchUrlFeature.tsx` — Main UI container
- `src/features/batch-url/batchUrlService.ts` — Pure validation, generation, slicing, and opening orchestration
- `src/features/batch-url/types.ts` — `BatchOpenMode`, `BatchInfo`, `BatchValidationResult`
- `src/features/batch-url/components/` — `BatchControlsBar.tsx`, `BatchToolbar.tsx`, `PatternImportDialog.tsx`

## 2. State & Persistence
- `currentState.batchUrl`: `urlPattern`, `startId`, `endId`, `generatedUrls`, `batchSize`, `currentOpenIndex`, `expanded`
- `STORAGE_KEYS.BATCH_OPEN_MODE`: `"normal" | "anti-redirect" | "freeze"` (persisted independently across sessions via `loadBatchOpenMode` / `persistBatchOpenMode`)

## 3. Execution Flow

```mermaid
flowchart TD
  Input["Pattern ({id}) + startId + endId"] --> Validate["validateBatchInputs()"]
  Validate -->|"Invalid"| Err["LocalizedError / inline message"]
  Validate -->|"Valid (<= 10,000 URLs)"| Gen["generateBatchUrls()\nreplace /{id}/g"]
  Gen --> Save["Persist currentState.batchUrl\n(currentOpenIndex = 0)"]
  Save --> Mode{"batchOpenMode"}
  Mode -->|"normal"| OpenNorm["openUrls(batchSlice)\n(active: false)"]
  Mode -->|"anti-redirect / freeze"| OpenProt["Loop openProtectedTab(url, mode,\n{ active: false })"]
  OpenNorm --> Progress["Update currentOpenIndex\n& calculateBatchInfo()"]
  OpenProt --> Progress
```

### Validation Rules (`validateBatchInputs`)
- `pattern` must be non-empty and contain `{id}`.
- `startId` and `endId` must parse as valid integers with `start <= end`.
- Range size (`end - start + 1`) is capped at **`10,000`** URLs to protect browser memory and storage.

### Batch Slicing & Progress (`openSingleBatchWithMode`, `calculateBatchInfo`)
- Slices `urls.slice(startIndex, Math.min(startIndex + batchSize, urls.length))`.
- Clamps `safeBatchSize = Math.max(1, batchSize)` and computes `totalBatches`, `currentBatch`, `urlsInNextBatch`, `isComplete`, and `progress` percentage.

## 4. Workspace Handoffs
- **Send to Existing Instance**: invokes `onAddUrlsToInstance(urls)` → `SelectInstanceDialog` → `addMultipleUrlsToInstance`.
- **Create Instance from URLs**: invokes `onCreateInstanceFromUrls(urls)` → `InstanceFormDialog` → `createNewInstance`.
- **Send to Block Site**: invokes `onBlockDomains(domains)` to update `currentState.blockedDomains`.
