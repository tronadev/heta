import {
  CheckCheck,
  Copy,
  Download,
  Eye,
  FileCode2,
  RefreshCw,
  ScanSearch,
  X
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import {
  downloadTextFile,
  queryCurrentWindowHttpTabs,
  type TabSummary
} from "../../core"
import {
  Button,
  Checkbox,
  EmptyState,
  IconButton,
  Input,
  OutputPreviewModal,
  useDialog,
  useToast
} from "../../ui"
import { ExportFormatDialog } from "./components/ExportFormatDialog"
import { processFormat, validateTemplate } from "./exportFormatService"

interface ExtractorFeatureProps {
  exportFormat: string
  onExportFormatChange: (format: string) => void | Promise<void>
}

export const ExtractorFeature = ({
  exportFormat,
  onExportFormatChange
}: ExtractorFeatureProps) => {
  const [tabs, setTabs] = useState<TabSummary[]>([])
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set())
  const [filterText, setFilterText] = useState("")
  const toast = useToast()
  const formatDialog = useDialog()
  const previewDialog = useDialog()

  const loadTabs = async () => {
    const foundTabs = await queryCurrentWindowHttpTabs()
    setTabs(foundTabs)
    setSelectedIds(new Set(foundTabs.map((tab) => tab.id)))
  }

  useEffect(() => {
    void loadTabs()
  }, [])

  const filteredTabs = useMemo(() => {
    const query = filterText.trim().toLowerCase()
    if (!query) {
      return tabs
    }

    return tabs.filter(
      (tab) =>
        tab.url.toLowerCase().includes(query) ||
        tab.title.toLowerCase().includes(query)
    )
  }, [filterText, tabs])

  const selectedTabs = useMemo(
    () => filteredTabs.filter((tab) => selectedIds.has(tab.id)),
    [filteredTabs, selectedIds]
  )

  const formattedOutput = useMemo(() => {
    const validation = validateTemplate(exportFormat)
    if (!validation.valid) {
      return []
    }

    return processFormat(exportFormat, selectedTabs)
  }, [exportFormat, selectedTabs])

  const toggleOne = (id: number, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (checked) {
        next.add(id)
      } else {
        next.delete(id)
      }
      return next
    })
  }

  const handleSelectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      filteredTabs.forEach((tab) => next.add(tab.id))
      return next
    })
  }

  const handleClearVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      filteredTabs.forEach((tab) => next.delete(tab.id))
      return next
    })
  }

  const handleCopy = async () => {
    if (formattedOutput.length === 0) {
      toast.error("No rows available to copy.")
      return
    }

    await navigator.clipboard.writeText(formattedOutput.join("\n"))
    toast.success(`Copied ${formattedOutput.length} row(s) to clipboard.`)
  }

  const handleDownload = () => {
    if (formattedOutput.length === 0) {
      toast.error("No rows available to export.")
      return
    }

    downloadTextFile(formattedOutput.join("\n"), "heta-export.txt")
    toast.success(`Downloaded ${formattedOutput.length} row(s).`)
  }

  const allVisibleSelected =
    filteredTabs.length > 0 &&
    filteredTabs.every((tab) => selectedIds.has(tab.id))
  const anyVisibleSelected = filteredTabs.some((tab) => selectedIds.has(tab.id))

  return (
    <div className="flex h-full flex-col space-y-2">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="shrink-0 text-sm font-bold text-heta-text">Export</h2>
          <div className="inline-flex items-center overflow-hidden rounded-full border border-heta-border bg-heta-surface-subtle font-mono text-[11px]">
            <span className="bg-teal-100 px-2 py-0.5 font-bold text-teal-800 dark:bg-teal-500/20 dark:text-teal-300">
              {selectedTabs.length}
            </span>
            <span className="px-2 py-0.5 font-medium text-heta-muted">
              {filteredTabs.length} tabs
            </span>
          </div>
        </div>

        {/* Action icons & filter search */}
        <div className="ml-auto flex items-center gap-1">
          <IconButton
            disabled={allVisibleSelected || filteredTabs.length === 0}
            onClick={handleSelectAllVisible}
            size="md"
            title="Select all visible"
            tone="teal"
            variant="tinted">
            <CheckCheck className="h-4 w-4" />
          </IconButton>

          <IconButton
            disabled={!anyVisibleSelected}
            onClick={handleClearVisible}
            size="md"
            title="Clear selection"
            variant="danger">
            <X className="h-4 w-4" />
          </IconButton>

          <IconButton
            onClick={() => {
              void loadTabs()
            }}
            size="md"
            title="Refresh tabs"
            tone="neutral"
            variant="ghost">
            <RefreshCw className="h-3.5 w-3.5" />
          </IconButton>

          <Input
            className="h-8 w-36 px-2 py-1 text-xs"
            onChange={(event) => setFilterText(event.target.value)}
            placeholder="Filter URLs..."
            value={filterText}
          />
        </div>
      </div>

      {/* Flat Tab Checklist */}
      <div className="min-h-0 flex-1 divide-y divide-heta-border-subtle overflow-y-auto border-t border-heta-border">
        {filteredTabs.map((tab) => (
          <div
            className="flex items-center gap-2.5 px-1 py-1.5 transition hover:bg-heta-surface-subtle/60"
            key={tab.id}>
            <div className="flex shrink-0 items-center justify-center">
              <Checkbox
                checked={selectedIds.has(tab.id)}
                label=""
                onChange={(event) => toggleOne(tab.id, event.target.checked)}
              />
            </div>
            <div className="min-w-0 flex-1 text-xs">
              <p className="truncate font-semibold leading-tight text-heta-text">
                {tab.title || "Untitled"}
              </p>
              <p className="truncate font-mono text-[11px] leading-tight text-heta-muted">
                {tab.url}
              </p>
            </div>
          </div>
        ))}
        {filteredTabs.length === 0 ? (
          <EmptyState
            className="py-12"
            description={
              filterText
                ? `No tabs matching "${filterText}"`
                : "No tabs found in current window."
            }
            icon={<ScanSearch className="h-5 w-5" />}
            title="No tabs found"
          />
        ) : null}
      </div>

      {/* Bottom Controls */}
      <div className="space-y-2 border-t border-heta-border pt-2">
        {/* Flat Template Bar */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="shrink-0 text-[11px] font-medium text-heta-muted">
              Format:
            </span>
            <code className="truncate rounded border border-heta-border bg-heta-surface-subtle px-2 py-0.5 font-mono text-[11px] font-medium text-heta-text">
              {exportFormat}
            </code>
          </div>
          <Button
            className="h-7 shrink-0 gap-1 px-2.5 text-[11px]"
            onClick={formatDialog.onOpen}
            size="sm"
            variant="ghost">
            <FileCode2 className="h-3.5 w-3.5 text-heta-accent" />
            <span>Edit Format</span>
          </Button>
        </div>

        {/* Action buttons: Show, Copy, Download */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-1 items-center gap-1.5">
            <Button
              className="gap-1"
              disabled={formattedOutput.length === 0}
              onClick={previewDialog.onOpen}
              size="sm"
              variant="ghost">
              <Eye className="h-3.5 w-3.5 text-heta-accent" />
              <span>Show</span>
            </Button>
            <Button
              className="gap-1 font-semibold"
              disabled={formattedOutput.length === 0}
              onClick={() => {
                void handleCopy()
              }}
              size="sm">
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </Button>
            <Button
              className="gap-1 bg-emerald-600 font-semibold text-white hover:bg-emerald-700"
              disabled={formattedOutput.length === 0}
              onClick={handleDownload}
              size="sm">
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </Button>
          </div>

          <span className="shrink-0 font-mono text-[11px] text-heta-muted">
            {formattedOutput.length} row(s)
          </span>
        </div>
      </div>

      {/* Export Format Dialog */}
      <ExportFormatDialog
        exportFormat={exportFormat}
        onClose={formatDialog.onClose}
        onSave={(newFormat) => {
          void onExportFormatChange(newFormat)
          toast.success("Export format updated.")
        }}
        open={formatDialog.open}
        sampleTabs={selectedTabs}
      />

      {/* Extract Preview Dialog */}
      <OutputPreviewModal
        description="Formatted tab records based on current template"
        exportPrefix="extract"
        onClose={previewDialog.onClose}
        open={previewDialog.open}
        rows={formattedOutput}
        title="Extracted Output Preview"
      />
    </div>
  )
}
