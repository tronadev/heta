import { Globe, Lock, Plus, ShieldAlert } from "lucide-react"
import { useEffect, useState } from "react"

import type { FreezeMode } from "../../../core"
import { Button, Input, Modal, ModalFooter, ModalHeader, useToast } from "../../../ui"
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
      <ModalHeader
        closeTitle="Close (`)"
        description="Launch a new URL with instant protection mode"
        icon={<Plus className="h-4 w-4" />}
        onClose={onClose}
        title="Open in Protected Tab"
      />

      <div className="space-y-4 p-4 text-xs text-heta-text-secondary">
        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-heta-text">
            Target URL:
          </label>
          <div className="relative">
            <Input
              autoFocus
              className="h-9 pr-8 font-mono text-xs"
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && url.trim() && !loading) {
                  void handleOpen("freeze")
                }
              }}
              placeholder="e.g. https://example.com"
              value={url}
            />
            <Globe className="pointer-events-none absolute right-2.5 top-2.5 h-4 w-4 text-heta-muted" />
          </div>
          <p className="text-[10.5px] text-heta-muted">
            Enter any domain or full URL. Protocol (https://) will be added
            automatically if omitted.
          </p>
        </div>

        <div className="space-y-2 pt-1">
          <div className="text-[11.5px] font-semibold text-heta-text">
            Select Protection Mode to Launch:
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              className="flex cursor-pointer flex-col items-start gap-1 rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-left transition hover:border-amber-300 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-amber-500/30 dark:bg-amber-500/10 dark:hover:border-amber-500/50 dark:hover:bg-amber-500/15"
              disabled={loading || !url.trim()}
              onClick={() => void handleOpen("freeze")}
              type="button">
              <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 dark:text-amber-200">
                <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                <span>Open with Freeze</span>
              </div>
              <p className="text-[10px] leading-tight text-amber-800/80 dark:text-amber-300/80">
                Locks tab immediately. Blocks all navigations & clicks.
              </p>
            </button>

            <button
              className="flex cursor-pointer flex-col items-start gap-1 rounded-lg border border-violet-200 bg-violet-50/70 p-2.5 text-left transition hover:border-violet-300 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-violet-500/30 dark:bg-violet-500/10 dark:hover:border-violet-500/50 dark:hover:bg-violet-500/15"
              disabled={loading || !url.trim()}
              onClick={() => void handleOpen("anti-redirect")}
              type="button">
              <div className="flex items-center gap-1.5 text-xs font-bold text-violet-900 dark:text-violet-200">
                <ShieldAlert className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                <span>Open with Anti-Redirect</span>
              </div>
              <p className="text-[10px] leading-tight text-violet-800/80 dark:text-violet-300/80">
                Blocks auto-redirects, allows interactive link clicks.
              </p>
            </button>
          </div>
        </div>
      </div>

      <ModalFooter>
        <Button onClick={onClose} size="sm" variant="ghost">
          Cancel
        </Button>
      </ModalFooter>
    </Modal>
  )
}
