import { Globe, Plus } from "lucide-react"
import { useEffect, useState } from "react"

import {
  FREEZE_MODE_DEFINITIONS,
  FREEZE_MODE_MAP,
  normalizeFreezeTargetUrl,
  type FreezeMode
} from "../../../core"
import {
  Button,
  Input,
  Modal,
  ModalFooter,
  ModalHeader,
  useToast
} from "../../../ui"
import { openNewProtectedTab } from "../freezeTabService"
import {
  FREEZE_MODE_ICON_MAP,
  FREEZE_MODE_TONE_STYLES
} from "./freezeModeUi"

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
    const normalizedUrl = normalizeFreezeTargetUrl(url)
    if (!normalizedUrl) {
      toast.error("Please enter a valid http/https URL.")
      return
    }

    setLoading(true)
    try {
      const result = await openNewProtectedTab(normalizedUrl, mode)
      if (result.success && result.data) {
        toast.success(FREEZE_MODE_MAP[mode].openedToast)
        setUrl("")
        onSuccess()
        onClose()
      } else {
        toast.error(result.message || "Could not open protected tab.")
      }
    } catch {
      toast.error("Failed to launch protected tab.")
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
          <label
            className="block text-xs font-semibold text-heta-text"
            htmlFor="heta-protected-url-input">
            Target URL:
          </label>
          <div className="relative">
            <Input
              autoFocus
              className="h-9 pr-8 font-mono text-xs"
              id="heta-protected-url-input"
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
            {FREEZE_MODE_DEFINITIONS.map((def) => {
              const Icon = FREEZE_MODE_ICON_MAP[def.id]
              const style = FREEZE_MODE_TONE_STYLES[def.tone]

              return (
                <button
                  className={`flex cursor-pointer flex-col items-start gap-1 rounded-lg border p-2.5 text-left transition disabled:cursor-not-allowed disabled:opacity-50 ${style.openButton}`}
                  disabled={loading || !url.trim()}
                  key={def.id}
                  onClick={() => void handleOpen(def.id)}
                  type="button">
                  <div
                    className={`flex items-center gap-1.5 text-xs font-bold ${style.openTitle}`}>
                    <Icon className={`h-3.5 w-3.5 ${style.openIcon}`} />
                    <span>{def.openButtonLabel}</span>
                  </div>
                  <p className={`text-[10px] leading-tight ${style.openDesc}`}>
                    {def.openDescription}
                  </p>
                </button>
              )
            })}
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
