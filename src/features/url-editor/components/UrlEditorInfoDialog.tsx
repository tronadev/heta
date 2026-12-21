import { CheckCircle2, HelpCircle, Sparkles, SquarePen } from "lucide-react"

import { Button, Modal, ModalFooter, ModalHeader } from "../../../ui"

interface UrlEditorInfoDialogProps {
  open: boolean
  onClose: () => void
}

export const UrlEditorInfoDialog = ({
  open,
  onClose
}: UrlEditorInfoDialogProps) => {
  return (
    <Modal
      className="max-h-[520px] max-w-[460px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        closeTitle="Close (`)"
        description="Decompose, edit components, query parameters, and rebuild URL"
        icon={<SquarePen className="h-4 w-4" />}
        onClose={onClose}
        title="URL Editor Feature"
      />

      <div className="flex-1 divide-y divide-heta-border-subtle overflow-y-auto px-4 text-xs text-heta-text-secondary">
        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <HelpCircle className="h-3.5 w-3.5 text-heta-accent" />
            <span>This is useful for:</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 pl-1">
            <li>
              <strong>Scheme</strong> — Protocol (<code>https</code>,{" "}
              <code>http</code>)
            </li>
            <li>
              <strong>Host</strong> — Domain name or IP address (
              <code>example.com</code>)
            </li>
            <li>
              <strong>Port</strong> — Optional port number (e.g.{" "}
              <code>443</code>, <code>8080</code>)
            </li>
            <li>
              <strong>Path</strong> — Resource path (e.g.{" "}
              <code>/app/dashboard</code>)
            </li>
            <li>
              <strong>Query Parameters</strong> — Key/value pairs with dynamic
              row manipulation
            </li>
            <li>
              <strong>Fragment</strong> — Anchor part after <code>#</code>
            </li>
          </ul>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <CheckCircle2 className="h-3.5 w-3.5 text-heta-accent" />
            <span>How to use:</span>
          </div>
          <ol className="list-inside list-decimal space-y-0.5 pl-1">
            <li>
              Type or modify the <strong>Current URL</strong> or any specific
              component below
            </li>
            <li>
              Add/remove/edit individual <strong>Query Parameters</strong> (Key
              & Value)
            </li>
            <li>
              Live <strong>Preview</strong> updates automatically as you type
            </li>
            <li>
              Press <strong>Ctrl + Enter</strong> (or{" "}
              <strong>Cmd + Enter</strong>) to immediately apply to the active
              tab
            </li>
            <li>
              Use <strong>Copy Preview</strong> to copy the constructed URL to
              clipboard
            </li>
          </ol>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <Sparkles className="h-3.5 w-3.5 text-heta-accent" />
            <span>Key Features:</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 pl-1">
            <li>Auto-detects and loads current active tab URL on open</li>
            <li>Two-way parsing between full URL and decomposed parts</li>
            <li>
              Detailed key-value query parameter manager with individual row
              delete
            </li>
            <li>
              Sticky actions bar with instant clipboard copy and tab navigation
            </li>
          </ul>
        </div>
      </div>

      <ModalFooter>
        <Button onClick={onClose} size="sm" variant="ghost">
          Close
        </Button>
      </ModalFooter>
    </Modal>
  )
}
