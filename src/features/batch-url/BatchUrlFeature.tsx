import { useEffect, useState } from "react"

import {
  extractDomain,
  extractUrlPath,
  getActiveTab,
  type BatchUrlState,
  type BlockedDomain,
  type InstanceRecord
} from "../../core"
import { Textarea, useConfirm, useDialog, useToast } from "../../ui"
import {
  addMultipleBlockedDomains,
  loadBlockedDomains
} from "../block-site/blockSiteService"
import {
  InstanceFormDialog,
  type InstanceFormData
} from "../instances/components/InstanceFormDialog"
import { SelectInstanceDialog } from "../instances/components/SelectInstanceDialog"
import {
  addMultipleUrlsToInstance,
  createNewInstance,
  loadInstances
} from "../instances/instanceService"
import {
  calculateBatchInfo,
  loadBatchOpenMode,
  openSingleBatchWithMode,
  openUrlsWithMode,
  persistBatchOpenMode
} from "./batchUrlService"
import { BatchControlsBar } from "./components/BatchControlsBar"
import { BatchToolbar } from "./components/BatchToolbar"
import { PatternImportDialog } from "./components/PatternImportDialog"
import type { BatchOpenMode } from "./types"

interface BatchUrlFeatureProps {
  value: BatchUrlState
  onChange: (next: BatchUrlState) => void | Promise<void>
  onBlockDomains?: (domains: BlockedDomain[]) => void | Promise<void>
}

const toUrls = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)

export const BatchUrlFeature = ({
  value,
  onChange,
  onBlockDomains
}: BatchUrlFeatureProps) => {
  const toast = useToast()
  const confirm = useConfirm()
  const patternDialog = useDialog()
  const selectInstanceDialog = useDialog()
  const createInstanceDialog = useDialog()

  const [instances, setInstances] = useState<InstanceRecord[]>([])
  const [openMode, setOpenMode] = useState<BatchOpenMode>("normal")

  // Keep local raw text state so user can freely type, press Enter for newlines without getting stripped immediately
  const [rawText, setRawText] = useState(() => value.generatedUrls.join("\n"))

  useEffect(() => {
    void loadBatchOpenMode().then((mode) => {
      setOpenMode(mode)
    })
  }, [])

  // Sync from props if external value changes (e.g. from Pattern Import or Profile load)
  useEffect(() => {
    const canonical = value.generatedUrls.join("\n")
    const currentParsed = toUrls(rawText).join("\n")
    if (canonical !== currentParsed) {
      setRawText(canonical)
    }
  }, [value.generatedUrls])

  const update = (patch: Partial<BatchUrlState>) => {
    void onChange({ ...value, ...patch })
  }

  const urls = toUrls(rawText)
  const batchSize = Math.max(1, Number(value.batchSize) || 1)
  const batchInfo = calculateBatchInfo(
    urls.length,
    value.currentOpenIndex,
    batchSize
  )
  const isBatchIdle = (value.currentOpenIndex ?? 0) === 0

  const handleTextChange = (text: string) => {
    setRawText(text)
    update({
      generatedUrls: toUrls(text),
      currentOpenIndex: 0
    })
  }

  const handleModeChange = async (mode: BatchOpenMode) => {
    setOpenMode(mode)
    await persistBatchOpenMode(mode)
    toast.success(
      mode === "freeze"
        ? "Batch open mode set to Freeze (strict protection)."
        : mode === "anti-redirect"
          ? "Batch open mode set to Anti-Redirect (smart protection)."
          : "Batch open mode set to Normal."
    )
  }

  const handleOpenAll = async () => {
    if (urls.length === 0) {
      toast.error("No URLs available to open.")
      return
    }

    await openUrlsWithMode(urls, openMode)
    update({
      generatedUrls: urls,
      currentOpenIndex: urls.length
    })

    const modeLabel =
      openMode === "freeze"
        ? " with Freeze"
        : openMode === "anti-redirect"
          ? " with Anti-Redirect"
          : ""
    toast.success(`Opened all ${urls.length} URL(s)${modeLabel}.`)
  }

  const handleOpenNextBatch = async () => {
    if (urls.length === 0) {
      toast.error("No URLs available to open.")
      return
    }

    if (value.currentOpenIndex >= urls.length) {
      update({ currentOpenIndex: 0 })
      toast.info("All URLs already opened. Resetting progress.")
      return
    }

    const result = await openSingleBatchWithMode(
      urls,
      value.currentOpenIndex,
      batchSize,
      openMode
    )

    update({
      generatedUrls: urls,
      currentOpenIndex: result.newIndex
    })

    const info = calculateBatchInfo(urls.length, result.newIndex, batchSize)
    const modeLabel =
      openMode === "freeze"
        ? " [Freeze]"
        : openMode === "anti-redirect"
          ? " [Anti-Redirect]"
          : ""

    if (info.isComplete) {
      toast.success(`Completed opening all URLs${modeLabel}.`)
    } else {
      toast.info(
        `Opened batch ${info.currentBatch - 1}/${info.totalBatches} (${result.urlsOpened.length} URLs)${modeLabel}.`
      )
    }
  }

  const handleClearUrls = async () => {
    if (urls.length === 0) return

    const ok = await confirm({
      title: "Clear all URLs?",
      description: `This will remove all ${urls.length} URLs from the batch list.`,
      confirmLabel: "Clear URLs",
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    setRawText("")
    update({
      generatedUrls: [],
      currentOpenIndex: 0
    })
    toast.info("Cleared URL list.")
  }

  const handleResetProgress = () => {
    update({ currentOpenIndex: 0 })
    toast.info("Reset batch progress to 0.")
  }

  const handleAddActiveTab = async () => {
    try {
      const activeTab = await getActiveTab()
      const currentUrl = activeTab?.url
      if (!currentUrl || !currentUrl.startsWith("http")) {
        toast.error("Active tab is not a valid HTTP URL.")
        return
      }

      if (urls.includes(currentUrl)) {
        toast.info("This URL is already in the list.")
        return
      }

      const nextUrls = [...urls, currentUrl]
      setRawText(nextUrls.join("\n"))
      update({ generatedUrls: nextUrls })
      toast.success("Added active tab URL to Batch Links.")
    } catch {
      toast.error("Failed to get active tab.")
    }
  }

  const handleOpenAddToInstance = async () => {
    if (urls.length === 0) {
      toast.error("No URLs in the list to add.")
      return
    }
    const instList = await loadInstances()
    setInstances(instList)
    selectInstanceDialog.onOpen()
  }

  const handleConfirmAddToInstance = async (instanceId: string) => {
    const res = await addMultipleUrlsToInstance(instanceId, urls)
    if (res.success && res.data) {
      toast.success(
        res.message || `Added URLs to instance "${res.data.name}".`
      )
    } else {
      toast.error(res.message || "Failed to add URLs to instance.")
    }
  }

  const handleOpenCreateInstance = () => {
    if (urls.length === 0) {
      toast.error("No URLs in the list to create instance.")
      return
    }
    createInstanceDialog.onOpen()
  }

  const handleSubmitCreateInstance = async (data: InstanceFormData) => {
    const res = await createNewInstance(
      {
        name: data.name,
        color: data.color,
        icon: data.icon
      },
      false,
      urls.map((u) => ({
        url: u,
        title: u,
        groupId: null
      }))
    )

    if (res.success && res.data) {
      toast.success(
        `Created new instance "${res.data.name}" with ${urls.length} URLs.`
      )
    } else {
      toast.error(res.message || "Failed to create instance.")
    }
  }

  const handleBlockExtracted = async (kind: "domains" | "paths") => {
    if (urls.length === 0) {
      toast.error(
        kind === "domains"
          ? "No URLs in the list to extract domains."
          : "No URLs in the list to extract paths."
      )
      return
    }

    const extracted = Array.from(
      new Set(
        urls
          .map((u) =>
            kind === "domains" ? extractDomain(u) : extractUrlPath(u)
          )
          .filter(Boolean)
      )
    )

    if (extracted.length === 0) {
      toast.error(
        kind === "domains"
          ? "No valid domains could be extracted from URLs."
          : "No valid URL paths could be extracted from URLs."
      )
      return
    }

    const ok = await confirm({
      title:
        kind === "domains"
          ? "Block extracted domains?"
          : "Block extracted URL paths?",
      description:
        kind === "domains"
          ? `Found ${extracted.length} unique domain(s) from current URLs. Do you want to add them to your blocked sites list?`
          : `Found ${extracted.length} unique URL path(s) from current URLs. Do you want to add them to your blocked list?`,
      body: (
        <div className="max-h-32 space-y-0.5 overflow-y-auto rounded-lg border border-heta-border bg-heta-surface-subtle/60 p-2 font-mono text-[11px] text-heta-text-secondary">
          {extracted.map((item) => (
            <div className="truncate" key={item}>
              • {item}
            </div>
          ))}
        </div>
      ),
      confirmLabel: kind === "domains" ? "Block Domains" : "Block URL Paths",
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const currentBlocked = await loadBlockedDomains()
    const res = await addMultipleBlockedDomains(extracted, currentBlocked)

    if (onBlockDomains) {
      await onBlockDomains(res.list)
    }

    const label = kind === "domains" ? "domain(s)" : "URL path(s)"
    if (res.successCount === 0 && res.duplicates.length > 0) {
      toast.info(`All extracted ${label} are already in the block list.`)
      return
    }

    if (res.successCount > 0) {
      toast.success(`Added ${res.successCount} new ${label} to block list.`)
    }
  }

  return (
    <div className="flex h-full flex-col space-y-2">
      <BatchToolbar
        isBatchIdle={isBatchIdle}
        onAddActiveTab={() => void handleAddActiveTab()}
        onClearUrls={() => void handleClearUrls()}
        onOpenPatternImport={patternDialog.onOpen}
        urlCount={urls.length}
      />

      {/* Main Expandable Textarea (Takes full available height, locked when progress > 0%) */}
      <div className="flex-1 min-h-0 flex flex-col relative group">
        <Textarea
          className={`w-full flex-1 resize-none p-2.5 font-mono text-xs leading-relaxed transition ${
            value.currentOpenIndex > 0
              ? "cursor-not-allowed border-heta-border bg-heta-surface-subtle text-heta-muted selection:bg-slate-200 dark:selection:bg-slate-700"
              : "bg-heta-surface-subtle/40 focus:bg-heta-surface"
          }`}
          onChange={(event) => handleTextChange(event.target.value)}
          placeholder="Paste URLs here (one per line) or import from pattern..."
          readOnly={value.currentOpenIndex > 0}
          spellCheck={false}
          title={
            value.currentOpenIndex > 0
              ? "Batch opening in progress. Reset progress to edit URLs."
              : undefined
          }
          value={rawText}
        />
        {value.currentOpenIndex > 0 ? (
          <div className="pointer-events-none absolute right-2.5 top-2.5 rounded border border-heta-border bg-heta-surface px-1.5 py-0.5 text-[9.5px] font-medium text-heta-muted">
            Locked (in progress)
          </div>
        ) : null}
      </div>

      <BatchControlsBar
        batchSize={value.batchSize}
        currentBatch={batchInfo.currentBatch}
        currentOpenIndex={value.currentOpenIndex}
        onAddToInstance={() => void handleOpenAddToInstance()}
        onBatchSizeChange={(nextBatch) => update({ batchSize: nextBatch })}
        onBlockDomains={() => void handleBlockExtracted("domains")}
        onBlockUrlPaths={() => void handleBlockExtracted("paths")}
        onCreateInstance={handleOpenCreateInstance}
        onModeChange={(mode) => void handleModeChange(mode)}
        onOpenAll={() => void handleOpenAll()}
        onOpenNextBatch={() => void handleOpenNextBatch()}
        onResetProgress={handleResetProgress}
        openMode={openMode}
        progress={batchInfo.progress}
        totalBatches={batchInfo.totalBatches}
        urlCount={urls.length}
      />

      <PatternImportDialog
        initialEndId={value.endId}
        initialPattern={value.urlPattern}
        initialStartId={value.startId}
        onClose={patternDialog.onClose}
        onImport={(importedUrls, meta) => {
          setRawText(importedUrls.join("\n"))
          update({
            generatedUrls: importedUrls,
            urlPattern: meta.pattern,
            startId: meta.startId,
            endId: meta.endId,
            currentOpenIndex: 0
          })
          toast.success(`Imported ${importedUrls.length} URLs from pattern.`)
        }}
        open={patternDialog.open}
      />

      <SelectInstanceDialog
        instances={instances}
        onClose={selectInstanceDialog.onClose}
        onConfirm={handleConfirmAddToInstance}
        open={selectInstanceDialog.open}
        urlCount={urls.length}
      />

      <InstanceFormDialog
        disableWithCurrentTabs
        initialWithCurrentTabs={false}
        onClose={createInstanceDialog.onClose}
        onSubmit={handleSubmitCreateInstance}
        open={createInstanceDialog.open}
      />
    </div>
  )
}
