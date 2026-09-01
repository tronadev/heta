import { Globe, Lock, Plus, ShieldAlert, X } from "lucide-react"
import { useEffect, useState } from "react"

import type { FreezeMode } from "../../../core"
import { Button, Input, Modal, useToast } from "../../../ui"
import { openNewProtectedTab } from "../freezeTabService"

interface OpenProtectedTabDialogProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  initialUrl?: string
}

export const OpenProtectedTabDialog = ({
  open,
  onClose,
  onSuccess,
  initialUrl = ""
}: OpenProtectedTabDialogProps) => {
  const [url, setUrl] = useState(initialUrl)
  const [loading, setLoading] = useState(false)
  const toast = useToast()

  useEffect(() => {
    if (open) {
      setUrl(initialUrl || "")
    }
  }, [open, initialUrl])

  const handleOpen = async (mode: FreezeMode) => {
    const trimmed = url.trim()
    if (!trimmed) {
      toast.error("Please enter a valid web URL")
      return
    }

    setLoading(true)
    try {
      const entry = await openNewProtectedTab(trimmed, mode)
      if (entry) {
        toast.success(
          mode === "freeze"
            ? "New tab opened with Freeze Mode applied!"
            : "New tab opened with Anti-Redirect Guard applied!"
        )
        setUrl("")
        onSuccess()
        onClose()
      } else {
        toast.error("Could not open protected tab")
      }
    } catch {
      toast.error("Failed to launch protected tab")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal
      className="max-h-[500px] max-w-[440px]"
      onClose={onClose}
      open={open}>
      {/* Header */}
      <div className="relative border-b border-teal-100/80 bg-teal-50/85 px-4 py-3 text-slate-800">
        <button
          className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 transition hover:bg-teal-100 hover:text-slate-700"
          onClick={onClose}
          title="Close (`)"
          type="button">
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
            <Plus className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              Open in Protected Tab
            </h2>
            <p className="text-[11px] text-slate-500">
              Launch a new URL with instant protection mode
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-4 p-4 text-xs text-slate-600">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Target URL:
          </label>
          <div className="relative">
            <Input
              autoFocus
              className="h-9 pr-8 text-xs font-mono"
              placeholder="e.g. https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && url.trim() && !loading) {
                  void handleOpen("freeze")
                }
              }}
            />
            <Globe className="absolute right-2.5 top-2.5 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>
          <p className="text-[10.5px] text-slate-400">
            Enter any domain or full URL. Protocol (https://) will be added
            automatically if omitted.
          </p>
        </div>

        {/* Protection Mode Buttons */}
        <div className="space-y-2 pt-1">
          <div className="text-[11.5px] font-semibold text-slate-700">
            Select Protection Mode to Launch:
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={loading || !url.trim()}
              onClick={() => void handleOpen("freeze")}
              className="flex flex-col items-start gap-1 p-2.5 rounded-xl border border-amber-200 bg-amber-50/60 hover:bg-amber-50 hover:border-amber-300 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-xs">
              <div className="flex items-center gap-1.5 font-bold text-amber-900 text-xs">
                <Lock className="h-3.5 w-3.5 text-amber-600" />
                <span>Open with Freeze</span>
              </div>
              <p className="text-[10px] text-amber-800/80 leading-tight">
                Locks tab immediately. Blocks all navigations & clicks.
              </p>
            </button>

            <button
              type="button"
              disabled={loading || !url.trim()}
              onClick={() => void handleOpen("anti-redirect")}
              className="flex flex-col items-start gap-1 p-2.5 rounded-xl border border-violet-200 bg-violet-50/60 hover:bg-violet-50 hover:border-violet-300 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-xs">
              <div className="flex items-center gap-1.5 font-bold text-violet-900 text-xs">
                <ShieldAlert className="h-3.5 w-3.5 text-violet-600" />
                <span>Open with Anti-Redirect</span>
              </div>
              <p className="text-[10px] text-violet-800/80 leading-tight">
                Blocks auto-redirects, allows interactive link clicks.
              </p>
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end border-t border-slate-100 bg-slate-50/75 p-2.5">
        <Button onClick={onClose} size="sm" variant="ghost">
          Cancel
        </Button>
      </div>
    </Modal>
  )
}
