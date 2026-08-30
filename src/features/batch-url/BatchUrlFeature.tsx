import { useMemo, useState } from "react"

import type { BatchUrlState } from "../../core"
import { openSingleBatch, openUrls } from "../../core"
import { Alert, Button, Input, Section, Textarea } from "../../ui"
import { calculateBatchInfo, generateBatchUrls } from "./batchUrlService"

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

  const urlsText = useMemo(() => value.generatedUrls.join("\n"), [value.generatedUrls])

  const update = (patch: Partial<BatchUrlState>) => {
    void onChange({ ...value, ...patch })
  }

  const handleGenerate = () => {
    try {
      const generated = generateBatchUrls(value.urlPattern, value.startId, value.endId)
      update({
        generatedUrls: generated,
        currentOpenIndex: 0
      })
      setError("")
      setMessage(`Generated ${generated.length} URL(s).`)
    } catch (issue) {
      setMessage("")
      setError(issue instanceof Error ? issue.message : "Failed to generate URLs.")
    }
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

  const batchInfo = calculateBatchInfo(
    value.generatedUrls.length,
    value.currentOpenIndex,
    Math.max(1, Number(value.batchSize) || 1)
  )

  return (
    <Section
      title="Batch URL Generator"
      description="Generate links from pattern with {id}, then open all or open in chunks.">
      <div className="grid grid-cols-1 gap-2">
        <Input
          onChange={(event) => update({ urlPattern: event.target.value })}
          placeholder="https://example.com/page/{id}"
          value={value.urlPattern}
        />

        <div className="grid grid-cols-3 gap-2">
          <Input
            onChange={(event) => update({ startId: event.target.value })}
            placeholder="Start"
            type="number"
            value={value.startId}
          />
          <Input
            onChange={(event) => update({ endId: event.target.value })}
            placeholder="End"
            type="number"
            value={value.endId}
          />
          <Button
            onClick={handleGenerate}
            variant="secondary">
            Generate
          </Button>
        </div>

        <Textarea
          className="min-h-[140px] font-mono text-xs"
          onChange={(event) => {
            update({
              generatedUrls: toUrls(event.target.value),
              currentOpenIndex: 0
            })
          }}
          placeholder="Generated URLs..."
          value={urlsText}
        />

        <div className="grid grid-cols-3 gap-2">
          <Input
            min={1}
            onChange={(event) => {
              const nextBatch = Number.parseInt(event.target.value, 10)
              update({ batchSize: Number.isNaN(nextBatch) ? 1 : Math.max(1, nextBatch) })
            }}
            type="number"
            value={String(value.batchSize)}
          />
          <Button
            onClick={() => {
              void handleOpenAll()
            }}>
            Open All
          </Button>
          <Button
            onClick={() => {
              void handleOpenNextBatch()
            }}
            variant="ghost">
            Open Next
          </Button>
        </div>

        <div className="text-xs text-slate-500">
          Batch {Math.min(batchInfo.currentBatch, Math.max(1, batchInfo.totalBatches))}/
          {Math.max(1, batchInfo.totalBatches)} - {Math.round(batchInfo.progress)}% completed
        </div>

        <div className="flex gap-2">
          <Button
            onClick={() =>
              update({
                urlPattern: "",
                startId: "",
                endId: "",
                generatedUrls: [],
                currentOpenIndex: 0
              })
            }
            size="sm"
            variant="ghost">
            Reset
          </Button>
          <Button
            onClick={() => {
              update({
                urlPattern: value.urlPattern.includes("{id}")
                  ? value.urlPattern
                  : `${value.urlPattern}{id}`
              })
            }}
            size="sm"
            variant="ghost">
            Insert {'{id}'}
          </Button>
        </div>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}
    </Section>
  )
}
