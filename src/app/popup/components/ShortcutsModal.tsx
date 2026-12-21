import { Keyboard } from "lucide-react"

import { APP_SHORTCUTS } from "../../../core"
import { Button, Modal, ModalFooter, ModalHeader } from "../../../ui"

interface ShortcutsModalProps {
  open: boolean
  onClose: () => void
}

export const ShortcutsModal = ({ open, onClose }: ShortcutsModalProps) => {
  return (
    <Modal
      className="max-h-[520px] max-w-[440px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        description="Quick navigation and tab switching hotkeys"
        icon={<Keyboard className="h-4 w-4" />}
        onClose={onClose}
        title="Keyboard Shortcuts"
      />

      {/* Flat divided list */}
      <div className="flex-1 divide-y divide-heta-border-subtle overflow-y-auto px-4 py-1 text-xs">
        {APP_SHORTCUTS.map((item) => (
          <div
            className="flex items-center justify-between gap-3 py-2.5"
            key={item.key}>
            <div className="min-w-0 flex-1">
              <h3 className="text-xs font-semibold text-heta-text">
                {item.title}
              </h3>
              <p className="mt-0.5 text-[11px] leading-tight text-heta-muted">
                {item.description}
              </p>
            </div>

            <kbd className="flex min-w-[38px] shrink-0 items-center justify-center rounded-md border border-heta-border bg-heta-surface-subtle px-2 py-1 font-mono text-[11px] font-semibold text-heta-text">
              {item.key}
            </kbd>
          </div>
        ))}
      </div>

      <ModalFooter>
        <Button onClick={onClose} size="sm" variant="ghost">
          Close
        </Button>
      </ModalFooter>
    </Modal>
  )
}
