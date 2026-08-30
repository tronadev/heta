import {
  ArrowLeft,
  ArrowRight,
  CaseUpper,
  ChevronRight,
  Sparkles,
  Wand2,
  X
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import { Alert, Badge, Button, Input, Modal, useKeyboardShortcuts } from "../../../ui"
import { generateBatchUrls } from "../batchUrlService"

interface PatternImportDialogProps {
  open: boolean
  onClose: () => void
  initialPattern?: string
  initialStartId?: string
  initialEndId?: string
  onImport: (
    urls: string[],
    meta: { pattern: string; startId: string; endId: string }
  ) => void
}

export const PatternImportDialog = ({
  open,
  onClose,
  initialPattern = "",
  initialStartId = "",
  initialEndId = "",
  onImport
}: PatternImportDialogProps) => {
  const [step, setStep] = useState<1 | 2>(1)
  const [pattern, setPattern] = useState("")
  const [startId, setStartId] = useState("")
  const [endId, setEndId] = useState("")
  const [generatedUrls, setGeneratedUrls] = useState<string[]>([])
  const [error, setError] = useState("")

  useEffect(() => {
    if (open) {
      setStep(1)
      setPattern(initialPattern)
      setStartId(initialStartId)
      setEndId(initialEndId)
      setGeneratedUrls([])
      setError("")
    }
  }, [open, initialPattern, initialStartId, initialEndId])

  const handleContinue = useCallback(() => {
    setError("")
    try {
      const urls = generateBatchUrls(pattern, startId, endId)
      if (urls.length === 0) {
        setError("No URLs were generated.")
        return
      }
      setGeneratedUrls(urls)
      setStep(2)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate URLs.")
    }
  }, [pattern, startId, endId])

  const handleImportAction = useCallback(() => {
    onImport(generatedUrls, { pattern, startId, endId })
    onClose()
  }, [generatedUrls, onImport, pattern, startId, endId, onClose])

  // Support Ctrl+Enter (or Cmd+Enter) to Continue (Step 1) or Import (Step 2)
  useKeyboardShortcuts(
    [
      {
        key: "Enter",
        ctrlOrMeta: true,
        handler: () => {
          if (step === 1) {
            if (pattern.trim() && startId.trim() && endId.trim()) {
              handleContinue()
            }
          } else if (step === 2) {
            if (generatedUrls.length > 0) {
              handleImportAction()
            }
          }
        }
      }
    ],
    { enabled: open }
  )

  const handleShiftRange = () => {
    const s = Number.parseInt(startId, 10)
    const e = Number.parseInt(endId, 10)
    if (!Number.isNaN(s) && !Number.isNaN(e)) {
      const delta = e - s
      setStartId(String(s + delta + 1))
      setEndId(String(e + delta + 1))
    }
  }

  const previewItems =
    generatedUrls.length <= 4
      ? generatedUrls
      : [
          ...generatedUrls.slice(0, 2),
          `... (+${generatedUrls.length - 4} more URLs) ...`,
          ...generatedUrls.slice(-2)
        ]

  return (
    <Modal className="max-w-[440px]" onClose={onClose} open={open}>
      {/* Header */}
      <div className="relative border-b border-teal-100/80 bg-teal-50/85 px-4 py-3 text-slate-800">
        <button
          className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 transition hover:bg-teal-100 hover:text-slate-700"
          onClick={onClose}
          title="Close (`)"
          type="button">
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
            <Wand2 className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight text-slate-800">
                Import from Pattern
              </h2>
              <Badge className="bg-teal-100 text-teal-800 font-medium text-[10px]">
                Step {step} of 2
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500">
              {step === 1
                ? "Configure URL pattern and ID range"
                : "Preview and confirm import"}
            </p>
          </div>
        </div>
      </div>

      {/* Modal Body */}
      <div className="space-y-3.5 p-4 text-xs">
        {step === 1 ? (
          <div className="space-y-3">
            {/* Pattern Input with Fast ID Insert Button */}
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-slate-700">
                URL Pattern
              </label>
              <div className="flex gap-1.5">
                <Input
                  className="flex-1 font-mono text-xs"
                  onChange={(event) => setPattern(event.target.value)}
                  placeholder="https://example.com/item/{id}"
                  value={pattern}
                />
                <Button
                  className="shrink-0 font-mono text-[11px] font-semibold text-slate-700 px-2"
                  onClick={() => {
                    if (
                      !pattern.startsWith("https://www.") &&
                      !pattern.startsWith("http://www.")
                    ) {
                      if (pattern.startsWith("https://")) {
                        setPattern((prev) =>
                          prev.replace(/^https:\/\//, "https://www.")
                        )
                      } else if (pattern.startsWith("http://")) {
                        setPattern((prev) =>
                          prev.replace(/^http:\/\//, "http://www.")
                        )
                      } else {
                        setPattern((prev) => `https://www.${prev}`)
                      }
                    }
                  }}
                  size="sm"
                  title="Prepend https://www."
                  type="button"
                  variant="secondary">
                  <CaseUpper className="h-5 w-5" color="white" />
                </Button>
                <Button
                  className="shrink-0 font-mono font-bold px-2.5"
                  onClick={() => {
                    if (!pattern.includes("{id}")) {
                      setPattern((prev) => `${prev}{id}`)
                    }
                  }}
                  size="sm"
                  title="Insert {id} placeholder"
                  type="button"
                  variant="secondary">
                  {`{id}`}
                </Button>
              </div>
            </div>

            {/* ID Range Inputs */}
            <div className="space-y-1">
              <label className="block text-[11px] font-semibold text-slate-700">
                ID Range
              </label>
              <div className="flex items-center gap-1.5">
                <Input
                  className="w-full font-mono text-xs"
                  onChange={(event) => setStartId(event.target.value)}
                  placeholder="Start ID"
                  type="number"
                  value={startId}
                />
                <Button
                  className="shrink-0 px-2.5 text-slate-600"
                  onClick={handleShiftRange}
                  size="sm"
                  title="Shift range forward"
                  type="button"
                  variant="ghost">
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Input
                  className="w-full font-mono text-xs"
                  onChange={(event) => setEndId(event.target.value)}
                  placeholder="End ID"
                  type="number"
                  value={endId}
                />
              </div>
            </div>

            {error ? <Alert tone="error">{error}</Alert> : null}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                <span>Preview Generated URLs</span>
              </div>
              <Badge className="bg-teal-50 text-teal-700 font-bold">
                {generatedUrls.length} links
              </Badge>
            </div>

            <div className="max-h-[160px] space-y-1 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] leading-relaxed text-slate-700">
              {previewItems.map((url, idx) => (
                <div className="truncate" key={idx}>
                  {url}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/75 p-3">
        {step === 1 ? (
          <>
            <Button onClick={onClose} size="sm" variant="ghost">
              Cancel
            </Button>
            <Button
              className="gap-1.5"
              disabled={!pattern.trim() || !startId.trim() || !endId.trim()}
              onClick={handleContinue}
              size="sm"
              title="Continue (Ctrl+Enter)">
              <span>Continue</span>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <>
            <Button
              className="gap-1.5"
              onClick={() => setStep(1)}
              size="sm"
              variant="ghost">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back</span>
            </Button>
            <Button
              onClick={handleImportAction}
              size="sm"
              title="Import (Ctrl+Enter)">
              Import {generatedUrls.length} URLs
            </Button>
          </>
        )}
      </div>
    </Modal>
  )
}
