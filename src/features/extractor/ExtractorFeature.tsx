import {
  CheckCheck,
  Download,
  Eye,
  FileCode2,
  PanelTop,
  RefreshCw,
  ScanSearch
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import {
  downloadTextFile,
  queryCurrentWindowHttpTabs,
  type TabSummary
} from "../../core"
import { useTranslation } from "../../core/i18n/react"
import {
  BulkSelectButton,
  Button,
  Checkbox,
  CopyButton,
  EmptyState,
  IconButton,
  Input,
  OutputPreviewModal,
  StatCapsule,
  useDialog,
  useMultiSelect,
  useTransientFlag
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
  const { t, tPlural } = useTranslation()
  const [tabs, setTabs] = useState<TabSummary[]>([])
  const [filterText, setFilterText] = useState("")
  const [copied, triggerCopied] = useTransientFlag(1800)
  const formatDialog = useDialog()
  const previewDialog = useDialog()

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

  const tabIds = useMemo(() => tabs.map((tab) => tab.id), [tabs])
  const filteredTabIds = useMemo(
    () => filteredTabs.map((tab) => tab.id),
    [filteredTabs]
  )

  const selection = useMultiSelect<number>({
    itemIds: tabIds,
    visibleIds: filteredTabIds
  })

  const loadTabs = async () => {
    const foundTabs = await queryCurrentWindowHttpTabs()
    setTabs(foundTabs)
    selection.replaceSelection(foundTabs.map((tab) => tab.id))
  }

  useEffect(() => {
    void loadTabs()
  }, [])

  const selectedTabs = useMemo(
    () => filteredTabs.filter((tab) => selection.isSelected(tab.id)),
    [filteredTabs, selection]
  )

  const formattedOutput = useMemo(() => {
    const validation = validateTemplate(exportFormat)
    if (!validation.valid) {
      return []
    }

    return processFormat(exportFormat, selectedTabs)
  }, [exportFormat, selectedTabs])

  const handleCopy = async () => {
    if (formattedOutput.length === 0) return

    await navigator.clipboard.writeText(formattedOutput.join("\n"))
    triggerCopied()
  }

  const handleDownload = () => {
    if (formattedOutput.length === 0) return

    downloadTextFile(formattedOutput.join("\n"), "heta-export.txt")
  }

  return (
    <div className="flex h-full flex-col space-y-2">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="shrink-0 text-sm font-bold text-heta-text">
            {t("extractor.title")}
          </h2>
          <StatCapsule
            segments={[
              {
                id: "selected",
                icon: <CheckCheck className="h-3 w-3" />,
                value: selectedTabs.length,
                label: t("extractor.capsule.selected", {
                  count: selectedTabs.length
                }),
                tone: "accent"
              },
              {
                id: "visible",
                icon: <PanelTop className="h-3 w-3" />,
                value: filteredTabs.length,
                label: tPlural("extractor.capsule.visible", filteredTabs.length),
                tone: "muted"
              }
            ]}
          />
        </div>

        {/* Action icons & filter search */}
        <div className="ml-auto flex items-center gap-1">
          <BulkSelectButton
            clearSelectionLabel={t("common.bulk.clearSelection")}
            invertSelectionLabel={t("common.bulk.invertSelection")}
            onClearSelection={selection.clearVisible}
            onInvertSelection={selection.invertVisible}
            onSelectAll={selection.selectAllVisible}
            selectAllLabel={t("extractor.toolbar.selectAllVisible")}
            selectedCount={selection.selectedVisibleCount}
            totalCount={selection.totalVisibleCount}
          />

          <IconButton
            onClick={() => {
              void loadTabs()
            }}
            size="md"
            title={t("extractor.toolbar.refreshTabs")}
            tone="neutral"
            variant="outline">
            <RefreshCw className="h-3.5 w-3.5" />
          </IconButton>

          <Input
            className="h-8 w-36 px-2 py-1 text-xs"
            onChange={(event) => setFilterText(event.target.value)}
            placeholder={t("extractor.toolbar.filterPlaceholder")}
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
                checked={selection.isSelected(tab.id)}
                label=""
                onChange={(event) =>
                  selection.toggleOne(tab.id, event.target.checked)
                }
              />
            </div>
            <div className="min-w-0 flex-1 text-xs">
              <p className="truncate font-semibold leading-tight text-heta-text">
                {tab.title || t("extractor.untitled")}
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
                ? t("extractor.empty.noMatch", { query: filterText })
                : t("extractor.empty.noTabs")
            }
            icon={<ScanSearch className="h-5 w-5" />}
            title={t("extractor.empty.title")}
          />
        ) : null}
      </div>

      {/* Bottom Controls */}
      <div className="space-y-2 border-t border-heta-border pt-2">
        {/* Flat Template Bar */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="shrink-0 text-[11px] font-medium text-heta-muted">
              {t("extractor.footer.formatLabel")}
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
            <span>{t("extractor.footer.editFormat")}</span>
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
              <span>{t("common.actions.show")}</span>
            </Button>
            <CopyButton
              className="min-w-[78px] font-semibold"
              copied={copied}
              copiedLabel={t("common.actions.copied")}
              disabled={formattedOutput.length === 0}
              label={t("common.actions.copy")}
              onClick={() => {
                void handleCopy()
              }}
            />
            <Button
              className="gap-1 bg-emerald-600 font-semibold text-white hover:bg-emerald-700"
              disabled={formattedOutput.length === 0}
              onClick={handleDownload}
              size="sm">
              <Download className="h-3.5 w-3.5" />
              <span>{t("common.actions.download")}</span>
            </Button>
          </div>

          <span className="shrink-0 font-mono text-[11px] text-heta-muted">
            {tPlural("extractor.footer.rowCount", formattedOutput.length)}
          </span>
        </div>
      </div>

      {/* Export Format Dialog */}
      <ExportFormatDialog
        exportFormat={exportFormat}
        onClose={formatDialog.onClose}
        onSave={(newFormat) => {
          void onExportFormatChange(newFormat)
        }}
        open={formatDialog.open}
        sampleTabs={selectedTabs}
      />

      {/* Extract Preview Dialog */}
      <OutputPreviewModal
        closeLabel={t("common.actions.close")}
        copiedLabel={t("common.actions.copied")}
        copyAllLabel={t("common.actions.copyAll")}
        countLabel={t("extractor.preview.countLabel")}
        description={t("extractor.preview.description")}
        downloadLabel={t("common.actions.download")}
        emptyMessage={t("common.preview.noItems")}
        exportPrefix="extract"
        onClose={previewDialog.onClose}
        open={previewDialog.open}
        rows={formattedOutput}
        title={t("extractor.preview.title")}
      />
    </div>
  )
}
