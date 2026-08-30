import { CheckCircle2, HelpCircle, Layers3, Sparkles, X } from "lucide-react"

import { Button, Modal } from "../../../ui"

interface InstanceInfoDialogProps {
  open: boolean
  onClose: () => void
}

export const InstanceInfoDialog = ({
  open,
  onClose
}: InstanceInfoDialogProps) => {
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
          title="Close (`)"
          type="button">
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
            <Layers3 className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              Instance Manager Feature
            </h2>
            <p className="text-[11px] text-slate-500">
              Create, save, and restore multiple tab workspaces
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
            <li>Organizing different projects, topics, or workflows</li>
            <li>Switching between different sets of tabs quickly</li>
            <li>Saving and restoring specific tab configurations</li>
            <li>Managing multiple browser sessions efficiently</li>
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
              Click <strong>+ Create</strong> to create a new tab instance
            </li>
            <li>
              Use <strong>Save</strong> to snapshot current open tabs to an
              instance
            </li>
            <li>
              Use <strong>Open</strong> to restore tabs from an instance (append
              or replace)
            </li>
            <li>Delete or manage instances at any time</li>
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
            <li>Color-coded tags and custom icons for easy identification</li>
            <li>Tab count display and preview for each instance</li>
            <li>Badges for most recently saved and opened instances</li>
            <li>Option to append tabs or replace workspace when opening</li>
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
