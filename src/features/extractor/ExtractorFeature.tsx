import { Copy, Download, Eye, FileCode2, RefreshCw } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import { downloadTextFile, queryCurrentWindowHttpTabs, type TabSummary } from "../../core"
import { Alert, Badge, Button, Checkbox, Input, Section, useDialog } from "../../ui"
import { ExportFormatDialog } from "./components/ExportFormatDialog"
import { ExtractPreviewDialog } from "./components/ExtractPreviewDialog"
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
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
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
        tab.url.toLowerCase().includes(query) || tab.title.toLowerCase().includes(query)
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

  const handleCopy = async () => {
    if (formattedOutput.length === 0) {
      setError("No rows available to copy.")
      return
    }

    await navigator.clipboard.writeText(formattedOutput.join("\n"))
    setError("")
    setMessage(`Copied ${formattedOutput.length} row(s) to clipboard.`)
  }

  const handleDownload = () => {
    if (formattedOutput.length === 0) {
      setError("No rows available to export.")
      return
    }

    downloadTextFile(formattedOutput.join("\n"), "heta-export.txt")
    setError("")
    setMessage(`Downloaded ${formattedOutput.length} row(s).`)
  }

  const templateValidation = validateTemplate(exportFormat)

  return (
    <Section
      actions={
        <Button
          className="gap-1"
          onClick={() => {
            void loadTabs()
          }}
          size="sm"
          variant="ghost">
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Refresh</span>
        </Button>
      }
      description="Extract active window tabs with a custom formatting template."
      title="URL Extractor">
      <div className="grid grid-cols-1 gap-2.5">
        <Input
          onChange={(event) => setFilterText(event.target.value)}
          placeholder="Filter tabs by URL or title..."
          value={filterText}
        />

        <div className="flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Badge>{filteredTabs.length} tabs</Badge>
            <Badge className="bg-teal-50 text-teal-700">
              {selectedTabs.length} selected
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setSelectedIds(new Set(filteredTabs.map((tab) => tab.id)))}
              size="sm"
              variant="ghost">
              Select Visible
            </Button>
            <Button
              onClick={() => setSelectedIds(new Set())}
              size="sm"
              variant="ghost">
              Clear
            </Button>
          </div>
        </div>

        {/* Tab Checklist with clean vertical scroll */}
        <div className="max-h-[220px] space-y-1 overflow-y-auto rounded-xl border border-[var(--heta-border)] bg-white/70 p-2">
          {filteredTabs.map((tab) => (
            <div
              className="flex items-start gap-2 rounded-md px-1.5 py-1 transition hover:bg-white"
              key={tab.id}>
              <Checkbox
                checked={selectedIds.has(tab.id)}
                label=""
                onChange={(event) => toggleOne(tab.id, event.target.checked)}
              />
              <div className="min-w-0 flex-1 text-xs">
                <p className="truncate font-semibold text-slate-700">{tab.title || "Untitled"}</p>
                <p className="truncate font-mono text-[11px] text-slate-500">{tab.url}</p>
              </div>
            </div>
          ))}
          {filteredTabs.length === 0 ? (
            <p className="text-center py-6 text-xs text-slate-400">No tab matched current filter.</p>
          ) : null}
        </div>

        {/* Current Template Bar */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="shrink-0 text-[11px] text-slate-500">Format:</span>
            <code className="truncate rounded bg-white px-2 py-0.5 border border-slate-200 font-mono text-[11px] font-medium text-slate-800">
              {exportFormat}
            </code>
          </div>
          <Button
            className="gap-1 shrink-0 bg-white text-teal-700 border border-teal-200 hover:bg-teal-50 shadow-xs"
            onClick={formatDialog.onOpen}
            size="sm"
            variant="secondary">
            <FileCode2 className="h-3.5 w-3.5 text-teal-600" />
            <span>Edit Format</span>
          </Button>
        </div>

        {/* Action buttons: Show, Copy, Download */}
        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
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
              className="gap-1"
              disabled={formattedOutput.length === 0}
              onClick={() => {
                void handleCopy()
              }}
              size="sm">
              <Copy className="h-3.5 w-3.5" />
              <span>Copy</span>
            </Button>
            <Button
              className="gap-1"
              disabled={formattedOutput.length === 0}
              onClick={handleDownload}
              size="sm"
              variant="secondary">
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </Button>
          </div>

          <span className="text-[11px] text-slate-400">
            {formattedOutput.length} row(s)
          </span>
        </div>
      </div>

      {!templateValidation.valid ? (
        <Alert tone="error">{templateValidation.error}</Alert>
      ) : null}
      {error ? <Alert tone="error">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}

      {/* Export Format Dialog */}
      <ExportFormatDialog
        exportFormat={exportFormat}
        onClose={formatDialog.onClose}
        onSave={(newFormat) => {
          void onExportFormatChange(newFormat)
          setMessage("Export format updated.")
          setError("")
        }}
        open={formatDialog.open}
        sampleTabs={selectedTabs}
      />

      {/* Extract Preview Dialog */}
      <ExtractPreviewDialog
        onClose={previewDialog.onClose}
        open={previewDialog.open}
        rows={formattedOutput}
      />
    </Section>
  )
}
