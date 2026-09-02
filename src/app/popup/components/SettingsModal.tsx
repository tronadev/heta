import { Menu, Settings, X } from "lucide-react"
import { useEffect, useState } from "react"

import {
  CONTEXT_MENU_URL_DEBUG_MAX_LENGTH,
  getContextMenuUrlInfoEnabled,
  saveContextMenuUrlInfoEnabled,
  updateContextMenus
} from "../../../core"
import { Button, Card, Checkbox, Modal } from "../../../ui"

interface SettingsModalProps {
  open: boolean
  onClose: () => void
}

export const SettingsModal = ({ open, onClose }: SettingsModalProps) => {
  const [showUrlInfo, setShowUrlInfo] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!open) return
    const loadSettings = async () => {
      setLoading(true)
      const enabled = await getContextMenuUrlInfoEnabled()
      setShowUrlInfo(enabled)
      setLoading(false)
    }
    void loadSettings()
  }, [open])

  const handleToggleUrlInfo = async (checked: boolean) => {
    setShowUrlInfo(checked)
    await saveContextMenuUrlInfoEnabled(checked)
    await updateContextMenus()
  }

  return (
    <Modal
      className="max-h-[480px] max-w-[440px]"
      onClose={onClose}
      open={open}>
      {/* Header */}
      <div className="relative border-b border-teal-100/80 bg-teal-50/85 px-4 py-3 text-slate-800">
        <button
          className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 transition hover:bg-teal-100 hover:text-slate-700"
          onClick={onClose}
          title="Close"
          type="button">
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700 shadow-2xs">
            <Settings className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              Settings
            </h2>
            <p className="text-[11px] text-slate-500">
              Preferences & Context Menu Configuration
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-3.5 overflow-y-auto p-4 text-xs text-slate-600">
        {/* Context Menu Section */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <Menu className="h-3.5 w-3.5 text-teal-600" />
            <span>Context Menu</span>
          </div>

          <Card className="border-slate-200 bg-slate-50/60 p-3">
            <label className="flex cursor-pointer items-start gap-2.5 select-none">
              <Checkbox
                checked={showUrlInfo}
                className="mt-0.5"
                disabled={loading}
                label=""
                onChange={(e) => void handleToggleUrlInfo(e.target.checked)}
              />
              <div className="flex-1">
                <span className="font-semibold text-slate-800 text-xs">
                  Show detected URL info in context menu
                </span>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                  Adds 2 non-clickable info items below &ldquo;Open Heta
                  Helper&rdquo; in the right-click menu showing the detected
                  target URL and Selected URL (truncated to{" "}
                  {CONTEXT_MENU_URL_DEBUG_MAX_LENGTH} characters).
                </p>
              </div>
            </label>
          </Card>
        </div>
      </div>

      {/* Footer */}
      <div className="flex justify-end border-t border-slate-100 bg-slate-50/75 p-2.5">
        <Button onClick={onClose} size="sm" variant="ghost">
          Close
        </Button>
      </div>
    </Modal>
  )
}
