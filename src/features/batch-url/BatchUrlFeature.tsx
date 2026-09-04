import {
  Ban,
  ExternalLink,
  Layers,
  Link,
  Lock,
  MoreVertical,
  Play,
  Plus,
  PlusCircle,
  RotateCcw,
  Settings,
  ShieldAlert,
  Trash2,
  Wand2
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

import {
  extractDomain,
  extractUrlPath,
  getActiveTab,
  type BatchUrlState,
  type BlockedDomain,
  type InstanceRecord
} from "../../core"
import {
  Button,
  Card,
  Input,
  SegmentedSwitch,
  Textarea,
  useConfirm,
  useDialog,
  useToast,
  type SegmentedSwitchOption
} from "../../ui"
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

const BATCH_MODE_OPTIONS: SegmentedSwitchOption<BatchOpenMode>[] = [
  {
    value: "normal",
    label: "Normal",
    icon: <ExternalLink className="h-3 w-3" />
  },
  {
    value: "anti-redirect",
    label: "Anti-Redirect",
    icon: <ShieldAlert className="h-3 w-3" />
  },
  {
    value: "freeze",
    label: "Freeze",
    icon: <Lock className="h-3 w-3" />
  }
]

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
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  const moreMenuRef = useRef<HTMLDivElement>(null)

  const [settingsOpen, setSettingsOpen] = useState(false)
  const settingsRef = useRef<HTMLDivElement>(null)
  const [openMode, setOpenMode] = useState<BatchOpenMode>("normal")

  // Keep local raw text state so user can freely type, press Enter for newlines without getting stripped immediately
  const [rawText, setRawText] = useState(() => value.generatedUrls.join("\n"))

  // Load persisted batch open mode on mount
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

  // Click outside listener for more actions menu & settings popover
  useEffect(() => {
    if (!moreMenuOpen && !settingsOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (
        moreMenuOpen &&
        moreMenuRef.current &&
        !moreMenuRef.current.contains(e.target as Node)
      ) {
        setMoreMenuOpen(false)
      }
      if (
        settingsOpen &&
        settingsRef.current &&
        !settingsRef.current.contains(e.target as Node)
      ) {
        setSettingsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [moreMenuOpen, settingsOpen])

  const update = (patch: Partial<BatchUrlState>) => {
    void onChange({ ...value, ...patch })
  }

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
    const urls = toUrls(rawText)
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
    const urls = toUrls(rawText)
    if (urls.length === 0) {
      toast.error("No URLs available to open.")
      return
    }

    const batchSize = Math.max(1, Number(value.batchSize) || 1)

    // If complete, reset to start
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
    const urlsToClear = toUrls(rawText)
    if (urlsToClear.length === 0) return

    const ok = await confirm({
      title: "Clear all URLs?",
      description: `This will remove all ${urlsToClear.length} URLs from the batch list.`,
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

  const urls = toUrls(rawText)
  const batchSize = Math.max(1, Number(value.batchSize) || 1)
  const batchInfo = calculateBatchInfo(
    urls.length,
    value.currentOpenIndex,
    batchSize
  )

  const rangeEnd = Math.min(value.currentOpenIndex, urls.length)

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
      update({
        generatedUrls: nextUrls
      })
      toast.success("Added active tab URL to Batch Links.")
    } catch {
      toast.error("Failed to get active tab.")
    }
  }

  const isBatchIdle = (value.currentOpenIndex ?? 0) === 0

  // 1. Open Select Existing Instance Dialog
  const handleOpenAddToInstance = async () => {
    setMoreMenuOpen(false)
    if (urls.length === 0) {
      toast.error("No URLs in the list to add.")
      return
    }
    const instList = await loadInstances()
    setInstances(instList)
    selectInstanceDialog.onOpen()
  }

  // Confirm Add to Existing Instance
  const handleConfirmAddToInstance = async (instanceId: string) => {
    const res = await addMultipleUrlsToInstance(instanceId, urls)
    if (res.success && res.instance) {
      toast.success(
        res.message || `Added URLs to instance "${res.instance.name}".`
      )
    } else {
      toast.error(res.message || "Failed to add URLs to instance.")
    }
  }

  // 2. Open Create New Instance Dialog
  const handleOpenCreateInstance = () => {
    setMoreMenuOpen(false)
    if (urls.length === 0) {
      toast.error("No URLs in the list to create instance.")
      return
    }
    createInstanceDialog.onOpen()
  }

  // Confirm Create New Instance
  const handleSubmitCreateInstance = async (data: InstanceFormData) => {
    const newInst = await createNewInstance(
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

    toast.success(
      `Created new instance "${newInst.name}" with ${urls.length} URLs.`
    )
  }

  // 3. Block Domains
  const handleBlockDomains = async () => {
    setMoreMenuOpen(false)
    if (urls.length === 0) {
      toast.error("No URLs in the list to extract domains.")
      return
    }

    // Extract unique domains
    const domainSet = new Set<string>()
    for (const u of urls) {
      const d = extractDomain(u)
      if (d) {
        domainSet.add(d)
      }
    }

    const extractedDomains = Array.from(domainSet)
    if (extractedDomains.length === 0) {
      toast.error("No valid domains could be extracted from URLs.")
      return
    }

    const ok = await confirm({
      title: "Block extracted domains?",
      description: `Found ${extractedDomains.length} unique domain(s) from current URLs. Do you want to add them to your blocked sites list?`,
      body: (
        <div className="max-h-32 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/80 p-2 font-mono text-[11px] text-slate-600 space-y-0.5">
          {extractedDomains.map((d) => (
            <div className="truncate" key={d}>
              • {d}
            </div>
          ))}
        </div>
      ),
      confirmLabel: "Block Domains",
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const currentBlocked = await loadBlockedDomains()
    const res = await addMultipleBlockedDomains(
      extractedDomains,
      currentBlocked
    )

    if (onBlockDomains) {
      await onBlockDomains(res.list)
    }

    if (res.successCount === 0 && res.duplicates.length > 0) {
      toast.info("All extracted domains are already in the block list.")
      return
    }

    if (res.successCount > 0) {
      toast.success(`Added ${res.successCount} new domain(s) to block list.`)
    }
  }

  // 4. Block URL Paths
  const handleBlockUrlPaths = async () => {
    setMoreMenuOpen(false)
    if (urls.length === 0) {
      toast.error("No URLs in the list to extract paths.")
      return
    }

    // Extract unique URL paths (without queries/hash)
    const pathSet = new Set<string>()
    for (const u of urls) {
      const p = extractUrlPath(u)
      if (p) {
        pathSet.add(p)
      }
    }

    const extractedPaths = Array.from(pathSet)
    if (extractedPaths.length === 0) {
      toast.error("No valid URL paths could be extracted from URLs.")
      return
    }

    const ok = await confirm({
      title: "Block extracted URL paths?",
      description: `Found ${extractedPaths.length} unique URL path(s) from current URLs. Do you want to add them to your blocked list?`,
      body: (
        <div className="max-h-32 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50/80 p-2 font-mono text-[11px] text-slate-600 space-y-0.5">
          {extractedPaths.map((p) => (
            <div className="truncate" key={p}>
              • {p}
            </div>
          ))}
        </div>
      ),
      confirmLabel: "Block URL Paths",
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const currentBlocked = await loadBlockedDomains()
    const res = await addMultipleBlockedDomains(extractedPaths, currentBlocked)

    if (onBlockDomains) {
      await onBlockDomains(res.list)
    }

    if (res.successCount === 0 && res.duplicates.length > 0) {
      toast.info("All extracted URL paths are already in the block list.")
      return
    }

    if (res.successCount > 0) {
      toast.success(`Added ${res.successCount} new URL path(s) to block list.`)
    }
  }

  return (
    <Card className="flex h-full flex-col p-3 space-y-2.5">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-800">
          Batch Links{" "}
          <span className="font-normal text-slate-500">
            ({urls.length} links)
          </span>
        </h2>

        <div className="flex items-center gap-1.5">
          {/* Quick Add Active Tab URL button */}
          <Button
            className="h-8 w-8 p-0 text-teal-700 bg-teal-50 hover:bg-teal-100 hover:text-teal-800 disabled:opacity-40"
            disabled={!isBatchIdle}
            onClick={handleAddActiveTab}
            size="sm"
            title={
              isBatchIdle
                ? "Add active tab URL to list"
                : "Cannot add URLs while batch opening is in progress"
            }
            type="button"
            variant="secondary">
            <Plus className="h-4 w-4 text-teal-600" />
          </Button>

          {/* Pattern Wizard button */}
          <Button
            className="h-8 w-8 p-0 text-teal-700 bg-teal-50 hover:bg-teal-100 hover:text-teal-800"
            onClick={patternDialog.onOpen}
            size="sm"
            title="Import from Pattern"
            type="button"
            variant="secondary">
            <Wand2 className="h-4 w-4 text-teal-600" />
          </Button>

          {/* Clear links button */}
          <Button
            className="h-8 w-8 p-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
            disabled={urls.length === 0}
            onClick={handleClearUrls}
            size="sm"
            title="Clear links"
            type="button"
            variant="ghost">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Expandable Textarea (Takes full available height, locked when progress > 0%) */}
      <div className="flex-1 min-h-0 flex flex-col relative group">
        <Textarea
          className={`flex-1 w-full resize-none font-mono text-xs leading-relaxed p-2.5 transition ${
            value.currentOpenIndex > 0
              ? "bg-slate-50/90 text-slate-600 border-slate-200 cursor-not-allowed selection:bg-slate-200"
              : "bg-white/90 focus:bg-white"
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
          <div className="absolute right-2.5 top-2.5 rounded bg-slate-200/90 px-1.5 py-0.5 text-[9.5px] font-medium text-slate-600 shadow-xs pointer-events-none">
            Locked (in progress)
          </div>
        ) : null}
      </div>

      {/* Bottom Controls */}
      <div className="space-y-2 pt-1 border-t border-slate-100/80">
        <div className="flex items-center gap-2">
          {/* Batch Size Input */}
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500 shrink-0">
              Size:
            </span>
            <Input
              className="w-16 font-mono text-xs text-center px-1 py-1"
              min={1}
              onChange={(event) => {
                const nextBatch = Number.parseInt(event.target.value, 10)
                update({
                  batchSize: Number.isNaN(nextBatch)
                    ? 1
                    : Math.max(1, nextBatch)
                })
              }}
              type="number"
              value={String(value.batchSize)}
            />
          </div>

          {/* Open All Button */}
          <Button
            className="flex-1 gap-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs font-semibold"
            disabled={urls.length === 0}
            onClick={() => {
              void handleOpenAll()
            }}
            size="sm">
            <ExternalLink className="h-3.5 w-3.5" />
            <span>ALL</span>
          </Button>

          {/* Open Each Batch Button */}
          <Button
            className="flex-1 gap-1 bg-teal-600 hover:bg-teal-700 text-white shadow-xs font-semibold"
            disabled={urls.length === 0}
            onClick={() => {
              void handleOpenNextBatch()
            }}
            size="sm">
            <Play className="h-3 w-3 fill-current" />
            <span>EACH</span>
          </Button>

          {/* Reset Progress Button */}
          <Button
            className="h-8 w-8 p-0 text-amber-600 hover:bg-amber-50 hover:text-amber-700 disabled:opacity-40"
            disabled={value.currentOpenIndex === 0}
            onClick={handleResetProgress}
            size="sm"
            title="Reset batch progress"
            type="button"
            variant="ghost">
            <RotateCcw className="h-4 w-4" />
          </Button>

          {/* Batch Settings Popover (Between Reset & More Actions) */}
          <div className="relative" ref={settingsRef}>
            <Button
              className={`h-8 w-8 p-0 transition-colors ${
                settingsOpen || openMode !== "normal"
                  ? "text-teal-700 bg-teal-50 hover:bg-teal-100"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-800"
              }`}
              onClick={() => setSettingsOpen((prev) => !prev)}
              size="sm"
              title="Batch opening settings"
              type="button"
              variant="ghost">
              <Settings className="h-4 w-4" />
            </Button>

            {/* Settings Popover (opens upwards) */}
            {settingsOpen && (
              <div className="absolute right-0 bottom-full mb-1.5 z-30 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-xl animate-in fade-in zoom-in-95 duration-100 space-y-2.5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <div className="flex items-center gap-1.5">
                    <Settings className="h-3.5 w-3.5 text-teal-600" />
                    <span className="text-xs font-bold text-slate-800">
                      Batch Settings
                    </span>
                  </div>
                </div>

                {/* Option 1: Open Mode */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-slate-700">
                    Open Mode:
                  </label>
                  <SegmentedSwitch
                    className="w-full justify-between"
                    onChange={(val) => void handleModeChange(val)}
                    options={BATCH_MODE_OPTIONS}
                    value={openMode}
                  />
                  <p className="text-[10px] text-slate-400 leading-tight pt-0.5">
                    {openMode === "normal" &&
                      "Standard tab opening without protection."}
                    {openMode === "anti-redirect" &&
                      "Blocks background auto-redirects while permitting user clicks."}
                    {openMode === "freeze" &&
                      "Strictly freezes each opened tab at its destination URL."}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* More Actions Dropdown */}
          <div className="relative" ref={moreMenuRef}>
            <Button
              className="h-8 w-8 p-0 text-slate-600 hover:bg-slate-100 hover:text-slate-800 disabled:opacity-40"
              disabled={urls.length === 0}
              onClick={() => setMoreMenuOpen((prev) => !prev)}
              size="sm"
              title="More actions for current URLs"
              type="button"
              variant="ghost">
              <MoreVertical className="h-4 w-4" />
            </Button>

            {/* Dropdown Popup Menu (opens upwards) */}
            {moreMenuOpen && (
              <div className="absolute right-0 bottom-full mb-1.5 z-30 w-56 rounded-xl border border-slate-200 bg-white p-1 shadow-xl animate-in fade-in zoom-in-95 duration-100">
                <button
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-700 transition hover:bg-teal-50 hover:text-teal-800 cursor-pointer"
                  onClick={() => void handleOpenAddToInstance()}
                  type="button">
                  <Layers className="h-4 w-4 text-teal-600 shrink-0" />
                  <span>Add to instance</span>
                </button>

                <button
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-700 transition hover:bg-teal-50 hover:text-teal-800 cursor-pointer"
                  onClick={handleOpenCreateInstance}
                  type="button">
                  <PlusCircle className="h-4 w-4 text-teal-600 shrink-0" />
                  <span>Create new instance</span>
                </button>

                <div className="my-1 border-t border-slate-100" />

                <button
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-rose-600 transition hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                  onClick={() => void handleBlockDomains()}
                  type="button">
                  <Ban className="h-4 w-4 text-rose-500 shrink-0" />
                  <span>Block domains</span>
                </button>

                <button
                  className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-rose-600 transition hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                  onClick={() => void handleBlockUrlPaths()}
                  type="button">
                  <Link className="h-4 w-4 text-rose-500 shrink-0" />
                  <span>Block URL paths</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Visual Progress Bar and Stats */}
        {urls.length > 0 && (
          <div className="space-y-1 pt-0.5">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>
                {value.currentOpenIndex > 0 ? (
                  <>
                    Opened{" "}
                    <strong className="text-slate-700">
                      batch{" "}
                      {Math.min(
                        batchInfo.currentBatch - 1,
                        batchInfo.totalBatches
                      )}
                    </strong>{" "}
                    of {batchInfo.totalBatches} ({rangeEnd}/{urls.length})
                  </>
                ) : (
                  <>Ready ({urls.length} total URLs)</>
                )}
              </span>
              <span className="font-mono font-medium text-slate-600">
                {Math.round(batchInfo.progress)}%
              </span>
            </div>

            {/* Progress track */}
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-teal-500 transition-all duration-300 ease-out"
                style={{
                  width: `${Math.min(100, Math.max(0, batchInfo.progress))}%`
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Pattern Import Dialog */}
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

      {/* Select Existing Instance Dialog */}
      <SelectInstanceDialog
        instances={instances}
        onClose={selectInstanceDialog.onClose}
        onConfirm={handleConfirmAddToInstance}
        open={selectInstanceDialog.open}
        urlCount={urls.length}
      />

      {/* Create New Instance Dialog (with hidden/disabled current tabs checkbox) */}
      <InstanceFormDialog
        disableWithCurrentTabs
        initialWithCurrentTabs={false}
        onClose={createInstanceDialog.onClose}
        onSubmit={handleSubmitCreateInstance}
        open={createInstanceDialog.open}
      />
    </Card>
  )
}
