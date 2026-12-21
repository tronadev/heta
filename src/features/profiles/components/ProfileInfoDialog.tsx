import { CheckCircle2, HelpCircle, Sparkles, UserRound } from "lucide-react"

import { Button, Modal, ModalFooter, ModalHeader } from "../../../ui"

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
      <ModalHeader
        closeTitle="Close (`)"
        description="Save, load, and switch between customized extension configurations"
        icon={<UserRound className="h-4 w-4" />}
        onClose={onClose}
        title="Profile Manager Feature"
      />

      <div className="flex-1 divide-y divide-heta-border-subtle overflow-y-auto px-4 text-xs text-heta-text-secondary">
        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <HelpCircle className="h-3.5 w-3.5 text-heta-accent" />
            <span>This is useful for:</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 pl-1">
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

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <CheckCircle2 className="h-3.5 w-3.5 text-heta-accent" />
            <span>How to use:</span>
          </div>
          <ol className="list-inside list-decimal space-y-0.5 pl-1">
            <li>
              Click <strong>+ Create</strong> to create a new profile with
              selective scopes
            </li>
            <li>
              Click the <strong>Save</strong> button on any profile card to
              update its saved snapshot from your current workspace
            </li>
            <li>
              Click the <strong>Load</strong> button to apply only that
              profile&apos;s included scopes without overwriting unselected ones
            </li>
            <li>
              Use the options menu (<code>...</code>) to edit details/scopes,
              export, or delete
            </li>
          </ol>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <Sparkles className="h-3.5 w-3.5 text-heta-accent" />
            <span>Features:</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 pl-1">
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

      <ModalFooter>
        <Button onClick={onClose} size="sm" variant="ghost">
          Close
        </Button>
      </ModalFooter>
    </Modal>
  )
}
