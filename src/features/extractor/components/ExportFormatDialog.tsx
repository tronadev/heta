import { FileCode2, Plus, Sparkles, X } from "lucide-react"
import { useCallback, useEffect, useMemo, useState } from "react"

import type { TabSummary } from "../../../core"
import { Alert, Button, Input, Modal, useKeyboardShortcuts } from "../../../ui"
import {
  FORMAT_PARAMETERS,
  processFormat,
  validateTemplate
} from "../exportFormatService"

interface ExportFormatDialogProps {
  open: boolean
  onClose: () => void
  exportFormat: string
  onSave: (format: string) => void
  sampleTabs?: TabSummary[]
}

const PARAM_DESCRIPTIONS: Record<string, string> = {
  [FORMAT_PARAMETERS.ID]: "Index number (1, 2, 3...)",
  [FORMAT_PARAMETERS.ID_PADDED]: "Zero-padded index (01, 02, 03...)",
  [FORMAT_PARAMETERS.URL]: "Full URL of the tab",
  [FORMAT_PARAMETERS.URL_ORIGIN]: "Origin (scheme://host:port)",
  [FORMAT_PARAMETERS.URL_PATH]: "URL Path (origin + pathname)",
  [FORMAT_PARAMETERS.NAME]: "Page title"
}

const DEFAULT_SAMPLE_TABS: TabSummary[] = [
  {
    id: 1,
    title: "Google Search Engine",
    url: "https://www.google.com/search?q=heta+extension"
  },
  {
    id: 2,
    title: "GitHub Repository - Heta",
    url: "https://github.com/TrongAJTT/heta"
  }
]

export const ExportFormatDialog = ({
  open,
  onClose,
  exportFormat,
  onSave,
  sampleTabs = []
}: ExportFormatDialogProps) => {
  const [localFormat, setLocalFormat] = useState(exportFormat)
  const [error, setError] = useState("")

  useEffect(() => {
    if (open) {
      setLocalFormat(exportFormat)
      setError("")
    }
  }, [open, exportFormat])

  const previewTabs =
    sampleTabs.length > 0 ? sampleTabs.slice(0, 2) : DEFAULT_SAMPLE_TABS

  const previewOutput = useMemo(() => {
    const validation = validateTemplate(localFormat)
    if (!validation.valid) {
      return []
    }
    return processFormat(localFormat, previewTabs)
  }, [localFormat, previewTabs])

  const handleSave = useCallback(() => {
    const validation = validateTemplate(localFormat)
    if (!validation.valid) {
      setError(validation.error ?? "Invalid template.")
      return
    }
    onSave(localFormat)
    onClose()
  }, [localFormat, onSave, onClose])

  // Support Ctrl+Enter (or Cmd+Enter) to Save Template
  useKeyboardShortcuts(
    [
      {
        key: "Enter",
        ctrlOrMeta: true,
        handler: () => {
          handleSave()
        }
      }
    ],
    { enabled: open }
  )

  const handleInsertParam = (param: string) => {
    setLocalFormat(
      (prev) => `${prev}${prev.endsWith(" ") || prev === "" ? "" : " "}${param}`
    )
  }

  return (
    <Modal className="max-w-[460px]" onClose={onClose} open={open}>
      {/* Soft Pastel Header */}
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
            <FileCode2 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              Export Format Template
            </h2>
            <p className="text-[11px] text-slate-500">
              Customize format pattern for extracted tab rows
            </p>
          </div>
        </div>
      </div>

      {/* Modal Body */}
      <div className="flex-1 space-y-3.5 overflow-y-auto p-4 text-xs">
        {/* Format Template Input */}
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-slate-700">
            Format Template
          </label>
          <Input
            className="font-mono text-xs"
            onChange={(event) => setLocalFormat(event.target.value)}
            placeholder="<id>. <name> - <url>"
            value={localFormat}
          />
        </div>

        {/* Available & Insert Parameters List */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold text-slate-700">
            Insert Parameters
          </label>
          <div className="space-y-1">
            {Object.entries(PARAM_DESCRIPTIONS).map(([param, desc]) => (
              <button
                className="group flex w-full items-center justify-between gap-2 rounded-lg border border-transparent bg-white/70 px-2 py-1 text-left transition hover:border-teal-300 hover:bg-teal-50/60"
                key={param}
                onClick={() => handleInsertParam(param)}
                title={`Click to insert ${param}`}
                type="button">
                <div className="flex items-center gap-1.5">
                  <code className="rounded bg-teal-50 px-1.5 py-0.5 border border-teal-200/80 font-mono text-[11px] font-bold text-teal-800 group-hover:border-teal-400">
                    {param}
                  </code>
                  <span className="text-[11px] text-slate-500 group-hover:text-slate-700">
                    {desc}
                  </span>
                </div>
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-slate-400 transition group-hover:bg-teal-100 group-hover:text-teal-700">
                  <Plus className="h-3 w-3" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Live Preview */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
            <div className="flex items-center gap-1">
              <Sparkles className="h-3.5 w-3.5 text-teal-600" />
              <span>Live Preview (first 2 items)</span>
            </div>
          </div>

          <div className="max-h-[85px] space-y-1 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2 font-mono text-[11px] leading-relaxed text-slate-700">
            {previewOutput.map((line, idx) => (
              <div className="truncate" key={idx}>
                {line}
              </div>
            ))}
            {previewOutput.length === 0 ? (
              <p className="font-sans text-[11px] text-slate-400">
                Enter a valid format template to see preview
              </p>
            ) : null}
          </div>
        </div>

        {error ? <Alert tone="error">{error}</Alert> : null}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/75 p-3">
        <Button onClick={onClose} size="sm" variant="ghost">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          size="sm"
          title="Save Template (Ctrl+Enter)">
          Save Template
        </Button>
      </div>
    </Modal>
  )
}
