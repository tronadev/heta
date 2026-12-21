import { Check, Copy, Download, Eye, X } from "lucide-react"
import { useState } from "react"

import { Badge } from "./Badge"
import { Button } from "./Button"
import { IconButton } from "./IconButton"
import { Modal } from "./Modal"

const triggerTextDownload = (content: string, filename: string): void => {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export interface OutputPreviewModalProps {
  open: boolean
  onClose: () => void
  rows: string[]
  title?: string
  description?: string
  countLabel?: string
  exportPrefix?: string
  defaultFilename?: string
  onDownload?: (content: string, filename: string) => void
  icon?: React.ComponentType<{ className?: string }>
}

export const OutputPreviewModal = ({
  open,
  onClose,
  rows,
  title = "Extracted Output Preview",
  description = "Formatted tab records based on current template",
  countLabel = "rows",
  exportPrefix = "extract",
  defaultFilename,
  onDownload,
  icon: Icon = Eye
}: OutputPreviewModalProps) => {
  const [copied, setCopied] = useState(false)

  if (!open) return null

  const handleCopy = async () => {
    if (rows.length === 0) return
    await navigator.clipboard.writeText(rows.join("\n"))
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  const handleDownload = () => {
    if (rows.length === 0) return
    const now = new Date()
    const timestamp = now
      .toISOString()
      .replace(/[-:]/g, "")
      .replace("T", "-")
      .slice(0, 15)
    const filename = defaultFilename || `heta-${exportPrefix}-${timestamp}.txt`
    const content = rows.join("\n")
    if (onDownload) {
      onDownload(content, filename)
    } else {
      triggerTextDownload(content, filename)
    }
  }

  return (
    <Modal
      className="max-h-[500px] max-w-[460px]"
      onClose={onClose}
      open={open}>
      {/* Header */}
      <div className="relative border-b border-teal-100/80 bg-teal-50/85 px-4 py-3 text-slate-800">
        <IconButton
          className="absolute right-3 top-3 text-slate-400 hover:bg-teal-100 hover:text-slate-700"
          onClick={onClose}
          size="sm"
          title="Close (` or Esc)"
          variant="ghost">
          <X className="h-4 w-4" />
        </IconButton>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight text-slate-800">
                {title}
              </h2>
              <Badge className="bg-teal-100 text-teal-800 font-mono text-[9.5px]">
                {rows.length} {countLabel}
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500">{description}</p>
          </div>
        </div>
      </div>

      {/* Modal Body */}
      <div className="flex-1 overflow-hidden p-4 text-xs">
        <div className="h-[260px] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-2.5 font-mono text-[11px] leading-relaxed text-slate-800 selection:bg-teal-100">
          {rows.length > 0 ? (
            rows.map((row, idx) => (
              <div className="whitespace-pre-wrap break-all py-0.5" key={idx}>
                {row}
              </div>
            ))
          ) : (
            <p className="py-6 text-center text-slate-400">
              No items available to display.
            </p>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/75 p-3">
        <Button onClick={onClose} size="sm" variant="ghost">
          Close
        </Button>

        <div className="flex items-center gap-1.5">
          <Button
            className="gap-1"
            disabled={rows.length === 0}
            onClick={handleDownload}
            size="sm"
            variant="secondary">
            <Download className="h-3.5 w-3.5" />
            <span>Download</span>
          </Button>

          <Button
            className="gap-1 min-w-[90px]"
            disabled={rows.length === 0}
            onClick={() => {
              void handleCopy()
            }}
            size="sm">
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-white" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy All</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
