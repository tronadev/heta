import { ArrowRightLeft, CheckCircle2, HelpCircle, Sparkles } from "lucide-react"

import { Button, Modal, ModalFooter, ModalHeader } from "../../../ui"

interface RedirectInfoDialogProps {
  open: boolean
  onClose: () => void
}

export const RedirectInfoDialog = ({
  open,
  onClose
}: RedirectInfoDialogProps) => {
  return (
    <Modal
      className="max-h-[520px] max-w-[460px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        closeTitle="Close (`)"
        description="Automatically redirect requests from one URL pattern to another"
        icon={<ArrowRightLeft className="h-4 w-4" />}
        onClose={onClose}
        title="Redirect Manager Feature"
      />

      <div className="flex-1 divide-y divide-heta-border-subtle overflow-y-auto px-4 text-xs text-heta-text-secondary">
        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <HelpCircle className="h-3.5 w-3.5 text-heta-accent" />
            <span>This is useful for:</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 pl-1">
            <li>Redirecting old domains to new destinations</li>
            <li>Blocking ads or trackers by redirecting to blank pages</li>
            <li>Creating custom shortcuts to frequently visited pages</li>
            <li>Redirecting tracking URLs to privacy-friendly alternatives</li>
          </ul>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <CheckCircle2 className="h-3.5 w-3.5 text-heta-accent" />
            <span>How to use:</span>
          </div>
          <ol className="list-inside list-decimal space-y-0.5 pl-1">
            <li>
              Enter the source URL pattern (supports wildcards with{" "}
              <code>*</code>)
            </li>
            <li>
              Enter the target URL (if protocol is omitted,{" "}
              <code>https://</code> will be added)
            </li>
            <li>
              Click <strong>+ Add</strong> or press <strong>Enter</strong>
            </li>
            <li>
              Changes are automatically synchronized to browser network rules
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
              Support for wildcard patterns (<code>*.example.com</code> or{" "}
              <code>example.com</code>)
            </li>
            <li>Bulk add multiple redirect rules at once</li>
            <li>Inline edit or toggle enable/disable per redirect rule</li>
            <li>
              Immediate automatic synchronization with Declarative Net Request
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
