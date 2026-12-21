import { CheckCircle2, HelpCircle, Sparkles, SquarePen, X } from "lucide-react"

import { Button, IconButton, Modal } from "../../../ui"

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
      {/* Header */}
      <div className="relative border-b border-teal-100/80 bg-teal-50/85 px-4 py-3 text-slate-800">
        <IconButton
          className="absolute right-3 top-3 text-slate-400 hover:bg-teal-100 hover:text-slate-700"
          onClick={onClose}
          size="xs"
          title="Close (`)"
          tone="neutral"
          variant="ghost">
          <X className="h-4 w-4" />
        </IconButton>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
            <SquarePen className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              URL Editor Feature
            </h2>
            <p className="text-[11px] text-slate-500">
              Decompose, edit components, query parameters, and rebuild URL
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-3.5 overflow-y-auto p-4 text-xs text-slate-600">
        {/* Purpose */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <HelpCircle className="h-3.5 w-3.5 text-teal-600" />
            <span>This is useful for:</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 text-slate-600 pl-1">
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

        <hr className="border-slate-100" />

        {/* How to use */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
            <span>How to use:</span>
          </div>
          <ol className="list-inside list-decimal space-y-0.5 text-slate-600 pl-1">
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

        <hr className="border-slate-100" />

        {/* Features */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <Sparkles className="h-3.5 w-3.5 text-teal-600" />
            <span>Key Features:</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 text-slate-600 pl-1">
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

      {/* Footer */}
      <div className="flex justify-end border-t border-slate-100 bg-slate-50/75 p-2.5">
        <Button onClick={onClose} size="sm" variant="ghost">
          Close
        </Button>
      </div>
    </Modal>
  )
}
