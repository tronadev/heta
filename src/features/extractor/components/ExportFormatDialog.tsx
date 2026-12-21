import { FileCode2, Plus, Sparkles } from "lucide-react"
import { useCallback, useEffect, useMemo, useState } from "react"

import type { TabSummary } from "../../../core"
import {
  Alert,
  Button,
  Input,
  Modal,
  ModalFooter,
  ModalHeader,
  useKeyboardShortcuts
} from "../../../ui"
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
      <ModalHeader
        closeTitle="Close (`)"
        description="Customize format pattern for extracted tab rows"
        icon={<FileCode2 className="h-4 w-4" />}
        onClose={onClose}
        title="Export Format Template"
      />

      {/* Modal Body */}
      <div className="flex-1 space-y-3.5 overflow-y-auto p-4 text-xs">
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-heta-text-secondary">
            Format Template
          </label>
          <Input
            className="font-mono text-xs"
            onChange={(event) => setLocalFormat(event.target.value)}
            placeholder="<id>. <name> - <url>"
            value={localFormat}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold text-heta-text-secondary">
            Insert Parameters
          </label>
          <div className="divide-y divide-heta-border-subtle">
            {Object.entries(PARAM_DESCRIPTIONS).map(([param, desc]) => (
              <button
                className="group flex w-full items-center justify-between gap-2 px-1 py-1.5 text-left transition hover:bg-heta-surface-subtle/60"
                key={param}
                onClick={() => handleInsertParam(param)}
                title={`Click to insert ${param}`}
                type="button">
                <div className="flex items-center gap-2">
                  <code className="rounded border border-teal-200/80 bg-teal-50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-teal-800 dark:border-teal-500/30 dark:bg-teal-500/15 dark:text-teal-300">
                    {param}
                  </code>
                  <span className="text-[11px] text-heta-muted group-hover:text-heta-text">
                    {desc}
                  </span>
                </div>
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded text-heta-muted transition group-hover:bg-teal-100 group-hover:text-teal-700 dark:group-hover:bg-teal-500/20 dark:group-hover:text-teal-300">
                  <Plus className="h-3 w-3" />
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1 text-[11px] font-semibold text-heta-text-secondary">
            <Sparkles className="h-3.5 w-3.5 text-heta-accent" />
            <span>Live Preview (first 2 items)</span>
          </div>

          <div className="max-h-[85px] space-y-1 overflow-y-auto rounded-lg border border-heta-border bg-heta-surface-subtle/60 p-2 font-mono text-[11px] leading-relaxed text-heta-text">
            {previewOutput.map((line, idx) => (
              <div className="truncate" key={idx}>
                {line}
              </div>
            ))}
            {previewOutput.length === 0 ? (
              <p className="font-sans text-[11px] text-heta-muted">
                Enter a valid format template to see preview
              </p>
            ) : null}
          </div>
        </div>

        {error ? <Alert tone="error">{error}</Alert> : null}
      </div>

      <ModalFooter>
        <Button onClick={onClose} size="sm" variant="ghost">
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          size="sm"
          title="Save Template (Ctrl+Enter)">
          Save Template
        </Button>
      </ModalFooter>
    </Modal>
  )
}
