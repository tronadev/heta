import { Play, RotateCcw, Trash2, Wand2 } from "lucide-react"
import { useMemo, useState } from "react"

import type { BatchUrlState } from "../../core"
import { openSingleBatch, openUrls } from "../../core"
import { Alert, Badge, Button, Input, Section, Textarea, useDialog } from "../../ui"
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
  const [error, setError] = useState<string>("")
  const [message, setMessage] = useState<string>("")
  const patternDialog = useDialog()

  const urlsText = useMemo(() => value.generatedUrls.join("\n"), [value.generatedUrls])

  const update = (patch: Partial<BatchUrlState>) => {
    void onChange({ ...value, ...patch })
  }

  const handleOpenAll = async () => {
    if (value.generatedUrls.length === 0) {
      setError("No URLs available to open.")
      return
    }

    await openUrls(value.generatedUrls)
    update({ currentOpenIndex: value.generatedUrls.length })
    setError("")
    setMessage(`Opened ${value.generatedUrls.length} URL(s).`)
  }

  const handleOpenNextBatch = async () => {
    if (value.generatedUrls.length === 0) {
      setError("No URLs available to open.")
      return
    }

    const result = await openSingleBatch(
      value.generatedUrls,
      value.currentOpenIndex,
      Math.max(1, Number(value.batchSize) || 1)
    )

    update({ currentOpenIndex: result.newIndex })

    const info = calculateBatchInfo(
      value.generatedUrls.length,
      result.newIndex,
      Math.max(1, Number(value.batchSize) || 1)
    )

    const status = info.isComplete
      ? "Completed opening all URLs."
      : `Opened ${result.urlsOpened.length} URL(s), ${Math.round(info.progress)}% done.`

    setError("")
    setMessage(status)
  }

  const handleClearUrls = () => {
    update({
      generatedUrls: [],
      currentOpenIndex: 0
    })
    setError("")
    setMessage("Cleared URL list.")
  }

  const handleResetProgress = () => {
    update({ currentOpenIndex: 0 })
    setError("")
    setMessage("Reset batch progress to 0.")
  }

  const batchInfo = calculateBatchInfo(
    value.generatedUrls.length,
    value.currentOpenIndex,
    Math.max(1, Number(value.batchSize) || 1)
  )

  return (
    <Section
      actions={
        <div className="flex items-center gap-1.5">
          <Button
            className="gap-1 bg-teal-50 text-teal-700 hover:bg-teal-100 hover:text-teal-800"
            onClick={patternDialog.onOpen}
            size="sm"
            variant="secondary">
            <Wand2 className="h-3.5 w-3.5 text-teal-600" />
            <span>Pattern Wizard</span>
          </Button>
          {value.generatedUrls.length > 0 ? (
            <Button
              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
              onClick={handleClearUrls}
              size="sm"
              title="Clear all URLs"
              variant="ghost">
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          ) : null}
        </div>
      }
      description="Manage URLs to open all at once or in customizable batches."
      title="Batch Links">
      <div className="grid grid-cols-1 gap-2">
        <div className="flex items-center justify-between">
          <Badge className="bg-teal-50 text-teal-700">
            {value.generatedUrls.length} URL(s)
          </Badge>
          <div className="text-[11px] text-slate-500">
            Batch {Math.min(batchInfo.currentBatch, Math.max(1, batchInfo.totalBatches))}/
            {Math.max(1, batchInfo.totalBatches)} • {Math.round(batchInfo.progress)}% done
          </div>
        </div>

        <Textarea
          className="min-h-[160px] font-mono text-xs"
          onChange={(event) => {
            update({
              generatedUrls: toUrls(event.target.value),
              currentOpenIndex: 0
            })
          }}
          placeholder="Paste URLs here (one per line) or use Pattern Wizard..."
          value={urlsText}
        />

        {/* Batch controls */}
        <div className="grid grid-cols-12 items-center gap-2 pt-1">
          <div className="col-span-4 flex items-center gap-1.5">
            <span className="text-[11px] text-slate-500">Size:</span>
            <Input
              className="font-mono text-xs"
              min={1}
              onChange={(event) => {
                const nextBatch = Number.parseInt(event.target.value, 10)
                update({ batchSize: Number.isNaN(nextBatch) ? 1 : Math.max(1, nextBatch) })
              }}
              type="number"
              value={String(value.batchSize)}
            />
          </div>

          <div className="col-span-8 flex justify-end gap-1.5">
            <Button
              className="gap-1"
              disabled={value.generatedUrls.length === 0}
              onClick={() => {
                void handleOpenAll()
              }}
              size="sm"
              variant="secondary">
              Open All
            </Button>
            <Button
              className="gap-1"
              disabled={value.generatedUrls.length === 0}
              onClick={() => {
                void handleOpenNextBatch()
              }}
              size="sm">
              <Play className="h-3 w-3 fill-current" />
              <span>Each Batch</span>
            </Button>
            <Button
              disabled={value.currentOpenIndex === 0}
              onClick={handleResetProgress}
              size="sm"
              title="Reset progress to start"
              variant="ghost">
              <RotateCcw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}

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
          setError("")
          setMessage(`Imported ${urls.length} URLs from pattern.`)
        }}
        open={patternDialog.open}
      />
    </Section>
  )
}
