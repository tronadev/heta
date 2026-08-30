import { ExternalLink, Play, RotateCcw, Trash2, Wand2 } from "lucide-react"
import { useMemo } from "react"

import type { BatchUrlState } from "../../core"
import { openSingleBatch, openUrls } from "../../core"
import { Button, Card, Input, Textarea, useDialog, useToast } from "../../ui"
import { calculateBatchInfo } from "./batchUrlService"
import { PatternImportDialog } from "./components/PatternImportDialog"

interface BatchUrlFeatureProps {
  value: BatchUrlState
  onChange: (next: BatchUrlState) => void | Promise<void>
}

const toUrls = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)

export const BatchUrlFeature = ({ value, onChange }: BatchUrlFeatureProps) => {
  const toast = useToast()
  const patternDialog = useDialog()

  const urlsText = useMemo(() => value.generatedUrls.join("\n"), [value.generatedUrls])

  const update = (patch: Partial<BatchUrlState>) => {
    void onChange({ ...value, ...patch })
  }

  const handleOpenAll = async () => {
    if (value.generatedUrls.length === 0) {
      toast.error("No URLs available to open.")
      return
    }

    await openUrls(value.generatedUrls)
    update({ currentOpenIndex: value.generatedUrls.length })
    toast.success(`Opened all ${value.generatedUrls.length} URL(s).`)
  }

  const handleOpenNextBatch = async () => {
    if (value.generatedUrls.length === 0) {
      toast.error("No URLs available to open.")
      return
    }

    const batchSize = Math.max(1, Number(value.batchSize) || 1)

    // If complete, reset to start
    if (value.currentOpenIndex >= value.generatedUrls.length) {
      update({ currentOpenIndex: 0 })
      toast.info("All URLs already opened. Resetting progress.")
      return
    }

    const result = await openSingleBatch(
      value.generatedUrls,
      value.currentOpenIndex,
      batchSize
    )

    update({ currentOpenIndex: result.newIndex })

    const info = calculateBatchInfo(
      value.generatedUrls.length,
      result.newIndex,
      batchSize
    )

    if (info.isComplete) {
      toast.success("Completed opening all URLs.")
    } else {
      toast.info(
        `Opened batch ${info.currentBatch - 1}/${info.totalBatches} (${result.urlsOpened.length} URLs).`
      )
    }
  }

  const handleClearUrls = () => {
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

  const batchSize = Math.max(1, Number(value.batchSize) || 1)
  const batchInfo = calculateBatchInfo(
    value.generatedUrls.length,
    value.currentOpenIndex,
    batchSize
  )

  const rangeEnd = Math.min(value.currentOpenIndex, value.generatedUrls.length)

  return (
    <Card className="flex h-full flex-col p-3 space-y-2.5">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-800">
          Batch Links{" "}
          <span className="font-normal text-slate-500">
            ({value.generatedUrls.length} links)
          </span>
        </h2>

        <div className="flex items-center gap-1.5">
          {/* Pattern Wizard button with icon only */}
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
            disabled={value.generatedUrls.length === 0}
            onClick={handleClearUrls}
            size="sm"
            title="Clear links"
            type="button"
            variant="ghost">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Expandable Textarea (Takes full available height) */}
      <div className="flex-1 min-h-0 flex flex-col">
        <Textarea
          className="flex-1 w-full resize-none font-mono text-xs leading-relaxed p-2.5 bg-white/90 focus:bg-white"
          onChange={(event) => {
            update({
              generatedUrls: toUrls(event.target.value),
              currentOpenIndex: 0
            })
          }}
          placeholder="Paste URLs here (one per line) or import from pattern..."
          value={urlsText}
        />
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
                update({ batchSize: Number.isNaN(nextBatch) ? 1 : Math.max(1, nextBatch) })
              }}
              type="number"
              value={String(value.batchSize)}
            />
          </div>

          {/* Open All Button */}
          <Button
            className="flex-1 gap-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs font-semibold"
            disabled={value.generatedUrls.length === 0}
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
            disabled={value.generatedUrls.length === 0}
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
        </div>

        {/* Visual Progress Bar and Stats */}
        {value.generatedUrls.length > 0 && (
          <div className="space-y-1 pt-0.5">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span>
                {value.currentOpenIndex > 0 ? (
                  <>
                    Opened{" "}
                    <strong className="text-slate-700">
                      batch {Math.min(batchInfo.currentBatch - 1, batchInfo.totalBatches)}
                    </strong>{" "}
                    of {batchInfo.totalBatches} ({rangeEnd}/{value.generatedUrls.length})
                  </>
                ) : (
                  <>Ready ({value.generatedUrls.length} total URLs)</>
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
                style={{ width: `${Math.min(100, Math.max(0, batchInfo.progress))}%` }}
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
        onImport={(urls, meta) => {
          update({
            generatedUrls: urls,
            urlPattern: meta.pattern,
            startId: meta.startId,
            endId: meta.endId,
            currentOpenIndex: 0
          })
          toast.success(`Imported ${urls.length} URLs from pattern.`)
        }}
        open={patternDialog.open}
      />
    </Card>
  )
}
