import { useEffect, useMemo, useState } from "react"

import { downloadTextFile, queryCurrentWindowHttpTabs, type TabSummary } from "../../core"
import { Alert, Badge, Button, Checkbox, Input, Section, Textarea } from "../../ui"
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
    setMessage(`Copied ${formattedOutput.length} row(s).`)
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
          onClick={() => {
            void loadTabs()
          }}
          size="sm"
          variant="ghost">
          Refresh
        </Button>
      }
      description="Extract active window tabs with a custom template."
      title="URL Extractor">
      <div className="grid grid-cols-1 gap-2">
        <Input
          onChange={(event) => setFilterText(event.target.value)}
          placeholder="Filter tabs by URL or title"
          value={filterText}
        />

        <div className="flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <Badge>{filteredTabs.length} tabs</Badge>
            <Badge className="bg-teal-100 text-teal-700">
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

        <div className="max-h-[140px] space-y-1 overflow-auto rounded-lg border border-[var(--heta-border)] bg-white/70 p-2">
          {filteredTabs.map((tab) => (
            <div
              className="flex items-start gap-2 rounded-md px-2 py-1 hover:bg-white"
              key={tab.id}>
              <Checkbox
                checked={selectedIds.has(tab.id)}
                label=""
                onChange={(event) => toggleOne(tab.id, event.target.checked)}
              />
              <div className="min-w-0 text-xs">
                <p className="truncate font-semibold text-slate-700">{tab.title}</p>
                <p className="truncate text-slate-500">{tab.url}</p>
              </div>
            </div>
          ))}
          {filteredTabs.length === 0 ? (
            <p className="text-xs text-slate-500">No tab matched current filter.</p>
          ) : null}
        </div>

        <Textarea
          className="font-mono text-xs"
          onChange={(event) => {
            void onExportFormatChange(event.target.value)
          }}
          placeholder="Template: <id>. <name> - <url>"
          rows={2}
          value={exportFormat}
        />

        <Textarea
          className="min-h-[120px] font-mono text-xs"
          readOnly
          value={formattedOutput.join("\n")}
        />

        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => {
              void handleCopy()
            }}
            size="sm">
            Copy
          </Button>
          <Button
            onClick={handleDownload}
            size="sm"
            variant="secondary">
            Download
          </Button>
          <Badge className="bg-amber-100 text-amber-800">Params: &lt;id&gt; &lt;idp&gt; &lt;url&gt; &lt;urlo&gt; &lt;urlp&gt; &lt;name&gt;</Badge>
        </div>
      </div>

      {!templateValidation.valid ? (
        <Alert tone="error">{templateValidation.error}</Alert>
      ) : null}
      {error ? <Alert tone="error">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}
    </Section>
  )
}
