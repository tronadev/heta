import { CheckCircle2, HelpCircle, Layers3, Sparkles } from "lucide-react"

import { Button, Modal, ModalFooter, ModalHeader } from "../../../ui"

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
      <ModalHeader
        closeTitle="Close (`)"
        description="Create, save, and restore multiple tab workspaces"
        icon={<Layers3 className="h-4 w-4" />}
        onClose={onClose}
        title="Instance Manager Feature"
      />

      <div className="flex-1 divide-y divide-heta-border-subtle overflow-y-auto px-4 text-xs text-heta-text-secondary">
        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <HelpCircle className="h-3.5 w-3.5 text-heta-accent" />
            <span>This is useful for:</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 pl-1">
            <li>Organizing different projects, topics, or workflows</li>
            <li>Switching between different sets of tabs quickly</li>
            <li>Saving and restoring specific tab configurations</li>
            <li>Managing multiple browser sessions efficiently</li>
          </ul>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <CheckCircle2 className="h-3.5 w-3.5 text-heta-accent" />
            <span>How to use:</span>
          </div>
          <ol className="list-inside list-decimal space-y-0.5 pl-1">
            <li>
              Click <strong>+ Create</strong> to create a new tab instance
            </li>
            <li>
              Use <strong>Save</strong> to snapshot current open tabs and Tab
              Groups to an instance
            </li>
            <li>
              Use <strong>Open</strong> to restore via <strong>Append In</strong>
              , <strong>Replace All</strong>, <strong>New Tab Group</strong>{" "}
              (flattens groups into one), or <strong>New Window</strong>
            </li>
            <li>Delete or manage instances at any time</li>
          </ol>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <Sparkles className="h-3.5 w-3.5 text-heta-accent" />
            <span>Features:</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 pl-1">
            <li>Preserves Tab Group titles, colors, and collapsed states</li>
            <li>Color-coded tags and custom icons for easy identification</li>
            <li>Tab and group count preview for each instance</li>
            <li>Badges for most recently saved and opened instances</li>
            <li>Remembers your last selected open mode automatically</li>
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
