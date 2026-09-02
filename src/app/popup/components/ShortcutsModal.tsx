import { Keyboard, X } from "lucide-react"

import { APP_SHORTCUTS } from "../../../core"
import { Button, Card, Modal } from "../../../ui"

interface ShortcutsModalProps {
  open: boolean
  onClose: () => void
}

export const ShortcutsModal = ({ open, onClose }: ShortcutsModalProps) => {
  return (
    <Modal
      className="max-h-[520px] max-w-[460px]"
      onClose={onClose}
      open={open}>
      {/* Header */}
      <div className="relative border-b border-teal-100/80 bg-teal-50/85 px-4 py-3 text-slate-800">
        <button
          className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 transition hover:bg-teal-100 hover:text-slate-700"
          onClick={onClose}
          title="Close (` or Esc)"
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
      <div className="flex-1 space-y-2 overflow-y-auto p-4 text-xs text-slate-600">
        {APP_SHORTCUTS.map((item) => (
          <Card
            className="flex items-center justify-between border-slate-200/90 bg-slate-50/70 p-3 transition hover:border-slate-300"
            key={item.key}>
            <div className="flex-1 pr-3">
              <h3 className="font-bold text-slate-800 text-xs">{item.title}</h3>
              <p className="mt-0.5 text-[11px] text-slate-500 leading-tight">
                {item.description}
              </p>
            </div>

            <div className="flex min-w-[42px] items-center justify-center rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-bold text-slate-800 shadow-2xs">
              {item.key}
            </div>
          </Card>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end border-t border-slate-100 bg-slate-50/75 px-4 py-2.5">
        <Button onClick={onClose} size="sm" variant="ghost">
          Close
        </Button>
      </div>
    </Modal>
  )
}
