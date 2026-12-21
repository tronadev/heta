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
        description="Decompose, clean tracking parameters, edit components, and rebuild URL"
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
              Type or paste a full URL into <strong>Current URL</strong> or
              modify any component below
            </li>
            <li>
              When tracking parameters or redirect wrappers are detected, click{" "}
              <strong>Clean</strong> in the header to strip them
            </li>
            <li>
              Add/remove/edit individual <strong>Query Parameters</strong> (Key
              & Value)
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
            <li>
              Instant parsing from <strong>Current URL</strong> into editable
              components with live <strong>Preview</strong>
            </li>
            <li>
              Conditional <strong>Clean URL</strong> button for global tracking
              params and popular sites (Google, YouTube, Amazon, Shopee,
              Facebook, X, TikTok, Reddit, and more)
            </li>
            <li>
              Automatic Freeze integration when applying URLs to protected tabs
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
