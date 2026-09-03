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
  Card,
  Checkbox,
  EmptyState,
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
    <Card className="flex h-full flex-col p-3 space-y-2.5">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-slate-800 shrink-0">Export</h2>
          {/* Dual Capsule Badge for Total & Selected */}
          <div className="inline-flex items-center overflow-hidden rounded-full border border-slate-200 bg-slate-50 text-[11px] font-mono shadow-2xs">
            <span className="bg-teal-100/90 px-2 py-0.5 font-bold text-teal-800">
              {selectedTabs.length}
            </span>
            <span className="px-2 py-0.5 text-slate-500 font-medium">
              {filteredTabs.length} tabs
            </span>
          </div>
        </div>

        {/* Action icons & filter search */}
        <div className="flex items-center gap-1.5 ml-auto">
          {/* Select all visible button */}
          <Button
            className="h-8 w-8 p-0 text-teal-700 bg-teal-50 hover:bg-teal-100 hover:text-teal-800 disabled:opacity-40"
            disabled={allVisibleSelected || filteredTabs.length === 0}
            onClick={handleSelectAllVisible}
            size="sm"
            title="Select all visible"
            type="button"
            variant="secondary">
            <CheckCheck className="h-4 w-4 text-teal-600" />
          </Button>

          {/* Clear visible selection button */}
          <Button
            className="h-8 w-8 p-0 text-rose-600 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-40"
            disabled={!anyVisibleSelected}
            onClick={handleClearVisible}
            size="sm"
            title="Clear selection"
            type="button"
            variant="ghost">
            <X className="h-4 w-4" />
          </Button>

          {/* Refresh tab list */}
          <Button
            className="h-8 w-8 p-0 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            onClick={() => {
              void loadTabs()
            }}
            size="sm"
            title="Refresh tabs"
            type="button"
            variant="ghost">
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>

          {/* Filter Input */}
          <Input
            className="w-36 h-8 text-xs px-2 py-1"
            onChange={(event) => setFilterText(event.target.value)}
            placeholder="Filter URLs..."
            value={filterText}
          />
        </div>
      </div>

      {/* Main Expandable Tab Checklist (Takes full available height) */}
      <div className="flex-1 min-h-0 overflow-y-auto rounded-xl border border-[var(--heta-border)] bg-white/80 p-1.5">
        {filteredTabs.map((tab) => (
          <div
            className="flex items-center gap-2.5 rounded-lg px-1 py-0.5 transition hover:bg-slate-50 border border-transparent hover:border-slate-100"
            key={tab.id}>
            <div className="flex shrink-0 items-center justify-center">
              <Checkbox
                checked={selectedIds.has(tab.id)}
                label=""
                onChange={(event) => toggleOne(tab.id, event.target.checked)}
              />
            </div>
            <div className="min-w-0 flex-1 text-xs">
              <p className="truncate font-semibold text-slate-700 leading-tight">
                {tab.title || "Untitled"}
              </p>
              <p className="truncate font-mono text-[11px] text-slate-400 leading-tight">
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
      <div className="space-y-2 pt-1 border-t border-slate-100/80">
        {/* Template Bar */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="shrink-0 text-[11px] text-slate-500 font-medium">
              Format:
            </span>
            <code className="truncate rounded bg-white px-2 py-0.5 border border-slate-200 font-mono text-[11px] font-medium text-slate-800">
              {exportFormat}
            </code>
          </div>
          <Button
            className="gap-1 shrink-0 bg-white text-teal-700 border border-teal-200 hover:bg-teal-50 shadow-2xs text-[11px] h-7 px-2.5"
            onClick={formatDialog.onOpen}
            size="sm"
            variant="secondary">
            <FileCode2 className="h-3.5 w-3.5 text-teal-600" />
            <span>Edit Format</span>
          </Button>
        </div>

        {/* Action buttons: Edit, Show, Copy, Download */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 flex-1">
            <Button
              className="gap-1 bg-teal-50 text-teal-700 hover:bg-teal-100 hover:text-teal-800"
              disabled={formattedOutput.length === 0}
              onClick={previewDialog.onOpen}
              size="sm"
              variant="secondary">
              <Eye className="h-3.5 w-3.5 text-teal-600" />
              <span>Show</span>
            </Button>
            <Button
              className="gap-1 bg-teal-600 hover:bg-teal-700 text-white shadow-xs font-semibold"
              disabled={formattedOutput.length === 0}
              onClick={() => {
                void handleCopy()
              }}
              size="sm">
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </Button>
            <Button
              className="gap-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs font-semibold"
              disabled={formattedOutput.length === 0}
              onClick={handleDownload}
              size="sm">
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </Button>
          </div>

          <span className="text-[11px] text-slate-400 shrink-0 font-mono">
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
    </Card>
  )
}
