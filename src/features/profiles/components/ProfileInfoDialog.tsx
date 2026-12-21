import { CheckCircle2, HelpCircle, Sparkles, UserRound, X } from "lucide-react"

import { Button, IconButton, Modal } from "../../../ui"

interface ProfileInfoDialogProps {
  open: boolean
  onClose: () => void
}

export const ProfileInfoDialog = ({
  open,
  onClose
}: ProfileInfoDialogProps) => {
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
            <UserRound className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              Profile Manager Feature
            </h2>
            <p className="text-[11px] text-slate-500">
              Save, load, and switch between customized extension configurations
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
            <li>Saving current extension states as reusable profiles</li>
            <li>
              Switching between different configs for work, study, or research
            </li>
            <li>
              Backing up and restoring extension data via JSON export/import
            </li>
            <li>
              Customizing which scopes (Batch, Extractor, Block, Redirect,
              Instance) to save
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
              Click <strong>+ Create</strong> to create a new profile with
              selective scopes
            </li>
            <li>
              Use <strong>Save to Active</strong> to update the current active
              profile
            </li>
            <li>
              Click the load/activate button on any profile to switch settings
            </li>
            <li>
              Use the options menu (<code>...</code>) to edit name, description
              or delete
            </li>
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
            <li>
              Granular scope selection: Batch URL, Extractor, Block Site,
              Redirect, Instances
            </li>
            <li>Import & export profiles as standard JSON backup files</li>
            <li>Active profile visual indicator with quick sync</li>
            <li>Automatic timestamp tracking for all modifications</li>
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
