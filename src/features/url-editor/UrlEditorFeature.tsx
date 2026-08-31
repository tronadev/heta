import {
  Copy,
  ExternalLink,
  HelpCircle,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  X
} from "lucide-react"
import { useCallback, useEffect, useMemo, useState } from "react"

import {
  getActiveTab,
  getUrlEditorPinned,
  saveUrlEditorPinned,
  updateActiveTabUrl
} from "../../core"
import {
  Button,
  Card,
  Input,
  useDialog,
  useKeyboardShortcuts,
  useToast
} from "../../ui"
import { UrlEditorInfoDialog } from "./components/UrlEditorInfoDialog"

interface QueryParam {
  key: string
  value: string
}

interface ParsedUrlParts {
  scheme: string
  host: string
  port: string
  path: string
  queryParams: QueryParam[]
  fragment: string
}

const parseUrlSafe = (urlString: string) => {
  try {
    return new URL(urlString)
  } catch {
    return null
  }
}

const buildUrlFromParts = ({
  scheme,
  host,
  port,
  path,
  queryParams,
  fragment
}: ParsedUrlParts): string => {
  if (!host || host.trim() === "") return ""
  const normalizedScheme = (scheme || "https").replace(":", "")
  const base = `${normalizedScheme}://${host.trim()}${
    port ? `:${String(port).trim()}` : ""
  }`

  let u: URL
  try {
    u = new URL(base)
  } catch {
    return ""
  }

  const normalizedPath = path?.startsWith("/") ? path : `/${path || ""}`
  u.pathname = normalizedPath
  u.search = ""
  ;(queryParams || []).forEach(({ key, value }) => {
    if (key.trim()) {
      u.searchParams.append(key.trim(), value ?? "")
    }
  })

  if (fragment) {
    u.hash = fragment.startsWith("#") ? fragment : `#${fragment}`
  }

  return u.toString()
}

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
  const infoDialog = useDialog()

  const loadActiveTabUrl = useCallback(async () => {
    const tab = await getActiveTab()
    const url = tab?.url ?? ""
    if (url) {
      setCurrentUrl(url)
    }
  }, [])

  useEffect(() => {
    void loadActiveTabUrl()
    void getUrlEditorPinned().then((pinned) => {
      setIsPinned(pinned)
    })
  }, [loadActiveTabUrl])

  // Parse when currentUrl changes
  useEffect(() => {
    const u = parseUrlSafe(currentUrl)
    if (!u) return
    setScheme(u.protocol.replace(":", ""))
    setHost(u.hostname || "")
    setPort(u.port || "")
    setPath(u.pathname || "")
    setFragment(u.hash ? u.hash.replace(/^#/, "") : "")
    const qp: QueryParam[] = []
    u.searchParams.forEach((value, key) => qp.push({ key, value }))
    setQueryParams(qp)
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
      const success = await updateActiveTabUrl(previewUrl)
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

  // Support Ctrl+Enter (or Cmd+Enter) to Apply
  useKeyboardShortcuts([
    {
      key: "Enter",
      ctrlOrMeta: true,
      handler: () => {
        void handleApply()
      }
    }
  ])

  // Render the Preview component block
  const renderPreviewBox = (isPinnedMode: boolean) => (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
        <span>Preview</span>
        <button
          className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium transition cursor-pointer ${
            isPinnedMode
              ? "text-teal-700 hover:bg-teal-50 hover:text-teal-800"
              : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          }`}
          onClick={() => {
            const next = !isPinned
            setIsPinned(next)
            void saveUrlEditorPinned(next)
          }}
          title={
            isPinnedMode ? "Unpin preview from bottom" : "Pin preview to bottom"
          }
          type="button">
          {isPinnedMode ? (
            <>
              <PinOff className="h-3 w-3 text-teal-600" />
              <span>Unpin</span>
            </>
          ) : (
            <>
              <Pin className="h-3 w-3 text-slate-500" />
              <span>Pin to bottom</span>
            </>
          )}
        </button>
      </div>
      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-[11px] text-slate-800 break-all select-all min-h-[38px] max-h-[56px] overflow-y-auto leading-relaxed shadow-2xs">
        {previewUrl || (
          <span className="text-slate-400 italic">No preview available</span>
        )}
      </div>
    </div>
  )

  return (
    <Card className="flex h-full flex-col p-3 space-y-2.5">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-slate-800 shrink-0">
            URL Editor
          </h2>

          {/* Capsule Badge */}
          <div className="inline-flex items-center overflow-hidden rounded-full border border-slate-200 bg-slate-50 text-[11px] font-mono shadow-2xs">
            <span className="bg-teal-100/90 px-2 py-0.5 font-bold text-teal-800">
              {queryParams.length}{" "}
              {queryParams.length === 1 ? "param" : "params"}
            </span>
          </div>
        </div>

        {/* Top-right action icons */}
        <div className="flex items-center gap-1.5 ml-auto">
          {/* Reload Active Tab URL */}
          <Button
            className="h-8 w-8 p-0 text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100 hover:text-slate-800"
            onClick={() => {
              void loadActiveTabUrl()
              toast.info("Reloaded active tab URL.")
            }}
            size="sm"
            title="Reload URL from active tab"
            type="button"
            variant="secondary">
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>

          {/* Info Dialog Button */}
          <Button
            className="h-8 w-8 p-0 text-sky-600 bg-sky-50 hover:bg-sky-100 hover:text-sky-700"
            onClick={infoDialog.onOpen}
            size="sm"
            title="About URL Editor feature"
            type="button"
            variant="secondary">
            <HelpCircle className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Main Expandable Form Content Area (Takes full available middle height) */}
      <div className="flex-1 min-h-0 overflow-y-auto rounded-xl border border-[var(--heta-border)] bg-white/80 p-2 space-y-2.5">
        {/* Current URL Input */}
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-slate-600">
            Current URL
          </label>
          <Input
            className="h-8 text-xs font-mono"
            onChange={(event) => setCurrentUrl(event.target.value)}
            placeholder="https://example.com/path?query=1#section"
            value={currentUrl}
          />
        </div>

        {/* Scheme, Host, Port (Single Row) */}
        <div className="grid grid-cols-12 gap-1.5">
          <div className="col-span-3 space-y-1">
            <label className="block text-[11px] font-semibold text-slate-600">
              Scheme
            </label>
            <Input
              className="h-8 text-xs font-mono px-2"
              onChange={(event) => setScheme(event.target.value)}
              placeholder="https"
              value={scheme}
            />
          </div>

          <div className="col-span-6 space-y-1">
            <label className="block text-[11px] font-semibold text-slate-600">
              Host
            </label>
            <Input
              className="h-8 text-xs font-mono px-2"
              onChange={(event) => setHost(event.target.value)}
              placeholder="example.com"
              value={host}
            />
          </div>

          <div className="col-span-3 space-y-1">
            <label className="block text-[11px] font-semibold text-slate-600">
              Port
            </label>
            <Input
              className="h-8 text-xs font-mono px-2"
              onChange={(event) => setPort(event.target.value)}
              placeholder="443"
              value={port}
            />
          </div>
        </div>

        {/* Path Input */}
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-slate-600">
            Path
          </label>
          <Input
            className="h-8 text-xs font-mono"
            onChange={(event) => setPath(event.target.value)}
            placeholder="/path/to/resource"
            value={path}
          />
        </div>

        {/* Query Parameters Section */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-700">
              Query Parameters
            </span>
            <button
              className="flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
              onClick={addQueryRow}
              type="button">
              <Plus className="h-3 w-3" />
              <span>Add parameter</span>
            </button>
          </div>

          {queryParams.length > 0 ? (
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
              {queryParams.map((param, idx) => (
                <div className="flex items-center gap-1.5" key={idx}>
                  <Input
                    className="h-7.5 text-xs font-mono flex-1 bg-white px-2"
                    onChange={(event) => setQueryKey(idx, event.target.value)}
                    placeholder="Key"
                    value={param.key}
                  />
                  <span className="text-slate-400 font-mono text-xs">=</span>
                  <Input
                    className="h-7.5 text-xs font-mono flex-1 bg-white px-2"
                    onChange={(event) => setQueryValue(idx, event.target.value)}
                    placeholder="Value"
                    value={param.value}
                  />
                  <button
                    className="flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                    onClick={() => removeQueryRow(idx)}
                    title="Remove parameter"
                    type="button">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-[11px] text-slate-400 italic py-1 text-center">
              No query parameters. Click &quot;Add parameter&quot; to append.
            </p>
          )}
        </div>

        {/* Fragment / Hash */}
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-slate-600">
            Fragment
          </label>
          <Input
            className="h-8 text-xs font-mono"
            onChange={(event) => setFragment(event.target.value)}
            placeholder="section-name"
            value={fragment}
          />
        </div>

        {/* Unpinned Preview Block (Rendered inside scrollable body when not pinned) */}
        {!isPinned ? renderPreviewBox(false) : null}
      </div>

      {/* Sticky Bottom Preview & Action Controls */}
      <div className="space-y-2 pt-1 border-t border-slate-100/90 shrink-0">
        {/* Pinned Preview Box (Sticky at bottom when pinned) */}
        {isPinned ? renderPreviewBox(true) : null}

        {/* Bottom Actions Buttons */}
        <div className="flex items-center gap-2">
          <Button
            className="flex-1 gap-1.5 h-8 bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-2xs font-semibold"
            disabled={!previewUrl}
            onClick={() => {
              void handleCopy()
            }}
            size="sm"
            type="button"
            variant="secondary">
            <Copy className="h-3.5 w-3.5 text-slate-500" />
            <span>Copy Preview</span>
          </Button>

          <Button
            className="flex-1 gap-1.5 h-8 bg-teal-600 hover:bg-teal-700 text-white shadow-xs font-semibold"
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

      {/* About this feature Dialog */}
      <UrlEditorInfoDialog
        onClose={infoDialog.onClose}
        open={infoDialog.open}
      />
    </Card>
  )
}
