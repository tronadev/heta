import { ArrowRightLeft, CheckCircle2, HelpCircle, Sparkles, X } from "lucide-react"

import { Button, IconButton, Modal } from "../../../ui"

interface RedirectInfoDialogProps {
  open: boolean
  onClose: () => void
}

export const RedirectInfoDialog = ({ open, onClose }: RedirectInfoDialogProps) => {
  return (
    <Modal className="max-h-[520px] max-w-[460px]" onClose={onClose} open={open}>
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
            <ArrowRightLeft className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              Redirect Manager Feature
            </h2>
            <p className="text-[11px] text-slate-500">
              Automatically redirect requests from one URL pattern to another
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
            <li>Redirecting old domains to new destinations</li>
            <li>Blocking ads or trackers by redirecting to blank pages</li>
            <li>Creating custom shortcuts to frequently visited pages</li>
            <li>Redirecting tracking URLs to privacy-friendly alternatives</li>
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
            <li>Enter the source URL pattern (supports wildcards with <code>*</code>)</li>
            <li>
              Enter the target URL (if protocol is omitted, <code>https://</code> will be added)
            </li>
            <li>Click <strong>+ Add</strong> or press <strong>Enter</strong></li>
            <li>Changes are automatically synchronized to browser network rules</li>
          </ol>
        </div>

        <hr className="border-slate-100" />

        {/* Features */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <Sparkles className="h-3.5 w-3.5 text-teal-600" />
            <span>Features:</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 text-slate-600 pl-1">
            <li>Support for wildcard patterns (<code>*.example.com</code> or <code>example.com</code>)</li>
            <li>Bulk add multiple redirect rules at once</li>
            <li>Inline edit or toggle enable/disable per redirect rule</li>
            <li>Immediate automatic synchronization with Declarative Net Request</li>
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
