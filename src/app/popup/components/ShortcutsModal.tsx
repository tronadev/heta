import { Keyboard, RotateCcw, X } from "lucide-react"
import { useEffect, useState } from "react"

import {
  DEFAULT_SHORTCUTS,
  getCustomShortcuts,
  saveCustomShortcuts,
  SHORTCUT_METADATA,
  type AppShortcutsConfig
} from "../../../core"
import { Button, Card, Modal, useToast } from "../../../ui"

interface ShortcutsModalProps {
  open: boolean
  onClose: () => void
  onShortcutsChange?: (shortcuts: AppShortcutsConfig) => void
}

export const ShortcutsModal = ({
  open,
  onClose,
  onShortcutsChange
}: ShortcutsModalProps) => {
  const [shortcuts, setShortcuts] =
    useState<AppShortcutsConfig>(DEFAULT_SHORTCUTS)
  const [listeningKey, setListeningKey] =
    useState<keyof AppShortcutsConfig | null>(null)
  const toast = useToast()

  useEffect(() => {
    if (!open) {
      setListeningKey(null)
      return
    }

    const loadShortcuts = async () => {
      const stored = await getCustomShortcuts()
      setShortcuts(stored)
    }

    void loadShortcuts()
  }, [open])

  // Listen for keydown when recording a new shortcut
  useEffect(() => {
    if (!listeningKey) return

    const handleRecordKey = (e: KeyboardEvent) => {
      e.preventDefault()
      e.stopPropagation()

      // Ignore modifier keys by themselves
      if (
        [
          "Shift",
          "Control",
          "Alt",
          "Meta",
          "CapsLock",
          "Tab"
        ].includes(e.key)
      ) {
        return
      }

      // Escape cancels recording
      if (e.key === "Escape") {
        setListeningKey(null)
        return
      }

      const rawKey = e.key.length === 1 ? e.key.toLowerCase() : e.key
      const updated = {
        ...shortcuts,
        [listeningKey]: rawKey
      }

      setShortcuts(updated)
      setListeningKey(null)
      void saveCustomShortcuts(updated)
      onShortcutsChange?.(updated)
      toast.show(
        `Shortcut for "${SHORTCUT_METADATA[listeningKey].title}" set to [${rawKey.toUpperCase()}]`,
        "success"
      )
    }

    window.addEventListener("keydown", handleRecordKey, { capture: true })
    return () => {
      window.removeEventListener("keydown", handleRecordKey, { capture: true })
    }
  }, [listeningKey, shortcuts, onShortcutsChange, toast])

  const handleResetDefaults = async () => {
    setShortcuts(DEFAULT_SHORTCUTS)
    setListeningKey(null)
    await saveCustomShortcuts(DEFAULT_SHORTCUTS)
    onShortcutsChange?.(DEFAULT_SHORTCUTS)
    toast.show("Shortcuts reset to defaults (1, 2, Q, W)", "info")
  }

  const formatKeyDisplay = (key: string) => {
    if (!key) return "None"
    if (key.length === 1) return key.toUpperCase()
    return key
  }

  const shortcutKeys: (keyof AppShortcutsConfig)[] = [
    "switchWorkspace",
    "switchActiveTab",
    "prevTab",
    "nextTab"
  ]

  return (
    <Modal className="max-h-[520px] max-w-[460px]" onClose={onClose} open={open}>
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
            <Keyboard className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              Keyboard Shortcuts
            </h2>
            <p className="text-[11px] text-slate-500">
              Quick navigation and tab switching hotkeys
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-2.5 overflow-y-auto p-4 text-xs text-slate-600">
        <div className="space-y-2">
          {shortcutKeys.map((keyId) => {
            const meta = SHORTCUT_METADATA[keyId]
            const currentVal = shortcuts[keyId]
            const isRecording = listeningKey === keyId

            return (
              <Card
                className="flex items-center justify-between border-slate-200/90 bg-slate-50/70 p-3 transition hover:border-slate-300"
                key={keyId}>
                <div className="flex-1 pr-3">
                  <h3 className="font-bold text-slate-800 text-xs">
                    {meta.title}
                  </h3>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-tight">
                    {meta.description}
                  </p>
                </div>

                <button
                  className={`flex min-w-[70px] items-center justify-center rounded-lg border px-3 py-1.5 font-mono text-xs font-bold transition-all shadow-2xs ${
                    isRecording
                      ? "animate-pulse border-teal-500 bg-teal-50 text-teal-800 ring-2 ring-teal-400/50"
                      : "border-slate-300 bg-white text-slate-800 hover:border-teal-400 hover:bg-teal-50/50 hover:text-teal-900"
                  }`}
                  onClick={() => setListeningKey(isRecording ? null : keyId)}
                  title={
                    isRecording ? "Press any key..." : "Click to assign new key"
                  }
                  type="button">
                  {isRecording ? (
                    <span className="text-[11px] font-medium text-teal-700 animate-pulse">
                      Press key...
                    </span>
                  ) : (
                    <span>{formatKeyDisplay(currentVal)}</span>
                  )}
                </button>
              </Card>
            )
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/75 px-4 py-2.5">
        <Button
          className="text-slate-600 hover:text-slate-900 gap-1.5"
          onClick={() => void handleResetDefaults()}
          size="sm"
          variant="ghost">
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset to defaults</span>
        </Button>

        <Button onClick={onClose} size="sm" variant="ghost">
          Close
        </Button>
      </div>
    </Modal>
  )
}
