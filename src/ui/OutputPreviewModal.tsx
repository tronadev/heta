import { Check, Copy, Download, Eye } from "lucide-react"
import { useState } from "react"

import { Badge } from "./Badge"
import { Button } from "./Button"
import { Modal, ModalFooter, ModalHeader } from "./Modal"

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
      <ModalHeader
        badge={
          <Badge className="bg-teal-50 font-mono text-[9.5px] text-teal-700 dark:bg-teal-500/15 dark:text-teal-300">
            {rows.length} {countLabel}
          </Badge>
        }
        description={description}
        icon={<Icon className="h-4 w-4" />}
        onClose={onClose}
        title={title}
      />

      {/* Modal Body */}
      <div className="flex-1 overflow-hidden p-4 text-xs">
        <div className="h-[260px] overflow-y-auto rounded-lg border border-heta-border bg-heta-surface-subtle/60 p-2.5 font-mono text-[11px] leading-relaxed text-heta-text selection:bg-teal-200 dark:selection:bg-teal-500/40">
          {rows.length > 0 ? (
            rows.map((row, idx) => (
              <div className="whitespace-pre-wrap break-all py-0.5" key={idx}>
                {row}
              </div>
            ))
          ) : (
            <p className="py-6 text-center text-heta-muted">
              No items available to display.
            </p>
          )}
        </div>
      </div>

      <ModalFooter className="justify-between">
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
            className="min-w-[90px] gap-1"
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
      </ModalFooter>
    </Modal>
  )
}
