import {
  Copy,
  ExternalLink,
  FolderTree,
  Globe,
  Hash,
  Link,
  Lock,
  Radio
} from "lucide-react"
import { useCallback, useEffect, useMemo, useState } from "react"

import {
  Button,
  Input,
  useConfirm,
  useDialog,
  useKeyboardShortcuts,
  useToast
} from "../../ui"
import { UrlEditorHeader } from "./components/UrlEditorHeader"
import { UrlEditorInfoDialog } from "./components/UrlEditorInfoDialog"
import { UrlPreviewBox } from "./components/UrlPreviewBox"
import { UrlQueryParamsSection } from "./components/UrlQueryParamsSection"
import type { QueryParam } from "./types"
import {
  applyUrlToActiveTab,
  buildUrlFromParts,
  loadActiveTabUrl,
  loadPinnedState,
  parseUrlParts,
  savePinnedState
} from "./urlEditorService"

export const UrlEditorFeature = () => {
  const [currentUrl, setCurrentUrl] = useState("")
  const [scheme, setScheme] = useState("https")
  const [host, setHost] = useState("")
  const [port, setPort] = useState("")
  const [path, setPath] = useState("")
  const [fragment, setFragment] = useState("")
  const [queryParams, setQueryParams] = useState<QueryParam[]>([])
  const [isPinned, setIsPinned] = useState(true)

  const toast = useToast()
  const confirm = useConfirm()
  const infoDialog = useDialog()

  const refreshActiveTabUrl = useCallback(async () => {
    const url = await loadActiveTabUrl()
    if (url) {
      setCurrentUrl(url)
    }
  }, [])

  useEffect(() => {
    void refreshActiveTabUrl()
    void loadPinnedState().then((pinned) => {
      setIsPinned(pinned)
    })
  }, [refreshActiveTabUrl])

  useEffect(() => {
    const parsed = parseUrlParts(currentUrl)
    if (!parsed) return
    setScheme(parsed.scheme)
    setHost(parsed.host)
    setPort(parsed.port)
    setPath(parsed.path)
    setFragment(parsed.fragment)
    setQueryParams(parsed.queryParams)
  }, [currentUrl])

  const previewUrl = useMemo(() => {
    return buildUrlFromParts({
      scheme,
      host,
      port,
      path,
      queryParams,
      fragment
    })
  }, [scheme, host, port, path, queryParams, fragment])

  const setQueryKey = (idx: number, key: string) => {
    setQueryParams((prev) => {
      const next = [...prev]
      next[idx] = { ...next[idx], key }
      return next
    })
  }

  const setQueryValue = (idx: number, value: string) => {
    setQueryParams((prev) => {
      const next = [...prev]
      next[idx] = { ...next[idx], value }
      return next
    })
  }

  const addQueryRow = () => {
    setQueryParams((prev) => [...prev, { key: "", value: "" }])
  }

  const removeQueryRow = (idx: number) => {
    setQueryParams((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleClearAllParams = async () => {
    if (queryParams.length === 0) return

    const ok = await confirm({
      title: "Clear all parameters?",
      description: `Remove all ${queryParams.length} query parameter${queryParams.length > 1 ? "s" : ""}? This cannot be undone.`,
      confirmLabel: "Clear All",
      variant: "danger",
      defaultFocus: "cancel"
    })

    if (ok) {
      setQueryParams([])
      toast.info("Cleared all query parameters.")
    }
  }

  const handleTogglePin = () => {
    const next = !isPinned
    setIsPinned(next)
    void savePinnedState(next)
  }

  const handleCopy = async () => {
    if (!previewUrl) {
      toast.error("No valid URL to copy.")
      return
    }
    try {
      await navigator.clipboard.writeText(previewUrl)
      toast.success("Preview URL copied.")
    } catch {
      toast.error("Failed to copy URL.")
    }
  }

  const handleApply = useCallback(async () => {
    if (!previewUrl || !host.trim()) {
      toast.error("Host is required to apply URL.")
      return
    }
    try {
      const success = await applyUrlToActiveTab(previewUrl)
      if (success) {
        toast.success("Applied to active tab.")
        setCurrentUrl(previewUrl)
      } else {
        toast.error("Failed to apply URL to active tab.")
      }
    } catch {
      toast.error("Failed to apply URL to active tab.")
    }
  }, [host, previewUrl, toast])

  useKeyboardShortcuts([
    {
      key: "Enter",
      ctrlOrMeta: true,
      handler: () => {
        void handleApply()
      }
    }
  ])

  return (
    <div className="flex h-full flex-col space-y-2">
      <UrlEditorHeader
        onOpenInfo={infoDialog.onOpen}
        onReload={() => {
          void refreshActiveTabUrl()
          toast.info("Reloaded active tab URL.")
        }}
        paramCount={queryParams.length}
      />

      <div className="min-h-0 flex-1 space-y-2.5 overflow-y-auto border-t border-heta-border pt-2.5">
        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-heta-text-secondary">
            <Link className="h-3.5 w-3.5 text-heta-muted" />
            <span>Current URL</span>
          </label>
          <Input
            className="h-8 font-mono text-xs"
            onChange={(event) => setCurrentUrl(event.target.value)}
            placeholder="https://example.com/path?query=1#section"
            value={currentUrl}
          />
        </div>

        <div className="grid grid-cols-12 gap-1.5">
          <div className="col-span-3 space-y-1">
            <label className="flex items-center gap-1 text-[11px] font-semibold text-heta-text-secondary">
              <Lock className="h-3 w-3 text-heta-muted" />
              <span>Scheme</span>
            </label>
            <Input
              className="h-8 px-2 font-mono text-xs"
              onChange={(event) => setScheme(event.target.value)}
              placeholder="https"
              value={scheme}
            />
          </div>

          <div className="col-span-6 space-y-1">
            <label className="flex items-center gap-1 text-[11px] font-semibold text-heta-text-secondary">
              <Globe className="h-3 w-3 text-heta-muted" />
              <span>Host</span>
            </label>
            <Input
              className="h-8 px-2 font-mono text-xs"
              onChange={(event) => setHost(event.target.value)}
              placeholder="example.com"
              value={host}
            />
          </div>

          <div className="col-span-3 space-y-1">
            <label className="flex items-center gap-1 text-[11px] font-semibold text-heta-text-secondary">
              <Radio className="h-3 w-3 text-heta-muted" />
              <span>Port</span>
            </label>
            <Input
              className="h-8 px-2 font-mono text-xs"
              onChange={(event) => setPort(event.target.value)}
              placeholder="443"
              value={port}
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-heta-text-secondary">
            <FolderTree className="h-3.5 w-3.5 text-heta-muted" />
            <span>Path</span>
          </label>
          <Input
            className="h-8 font-mono text-xs"
            onChange={(event) => setPath(event.target.value)}
            placeholder="/path/to/resource"
            value={path}
          />
        </div>

        <UrlQueryParamsSection
          onAdd={addQueryRow}
          onClearAll={() => void handleClearAllParams()}
          onKeyChange={setQueryKey}
          onRemove={removeQueryRow}
          onValueChange={setQueryValue}
          queryParams={queryParams}
        />

        <div className="space-y-1">
          <label className="flex items-center gap-1.5 text-[11px] font-semibold text-heta-text-secondary">
            <Hash className="h-3.5 w-3.5 text-heta-muted" />
            <span>Fragment</span>
          </label>
          <Input
            className="h-8 font-mono text-xs"
            onChange={(event) => setFragment(event.target.value)}
            placeholder="section-name"
            value={fragment}
          />
        </div>

        {!isPinned ? (
          <UrlPreviewBox
            isPinned={false}
            onTogglePin={handleTogglePin}
            previewUrl={previewUrl}
          />
        ) : null}
      </div>

      <div className="shrink-0 space-y-2 border-t border-heta-border pt-2">
        {isPinned ? (
          <UrlPreviewBox
            isPinned={true}
            onTogglePin={handleTogglePin}
            previewUrl={previewUrl}
          />
        ) : null}

        <div className="flex items-center gap-2">
          <Button
            className="h-8 flex-1 gap-1.5 font-semibold"
            disabled={!previewUrl}
            onClick={() => {
              void handleCopy()
            }}
            size="sm"
            type="button"
            variant="ghost">
            <Copy className="h-3.5 w-3.5 text-heta-muted" />
            <span>Copy Preview</span>
          </Button>

          <Button
            className="h-8 flex-1 gap-1.5 font-semibold"
            disabled={!previewUrl || !host.trim()}
            onClick={() => {
              void handleApply()
            }}
            size="sm"
            title="Apply to Active Tab (Ctrl+Enter)"
            type="button">
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Apply to Tab</span>
          </Button>
        </div>
      </div>

      <UrlEditorInfoDialog
        onClose={infoDialog.onClose}
        open={infoDialog.open}
      />
    </div>
  )
}
