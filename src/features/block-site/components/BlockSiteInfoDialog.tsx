import { CheckCircle2, Globe, HelpCircle, Shield } from "lucide-react"

import { Button, Modal, ModalFooter, ModalHeader } from "../../../ui"

interface BlockSiteInfoDialogProps {
  open: boolean
  onClose: () => void
}

export const BlockSiteInfoDialog = ({
  open,
  onClose
}: BlockSiteInfoDialogProps) => {
  return (
    <Modal
      className="max-h-[520px] max-w-[460px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        closeTitle="Close (`)"
        description="Prevent access to specific domains across your browser"
        icon={<Shield className="h-4 w-4" />}
        onClose={onClose}
        title="Block Site Feature"
      />

      <div className="flex-1 divide-y divide-heta-border-subtle overflow-y-auto px-4 text-xs text-heta-text-secondary">
        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <HelpCircle className="h-3.5 w-3.5 text-heta-accent" />
            <span>This is useful for:</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 pl-1">
            <li>Blocking ads and tracking domains</li>
            <li>Preventing access to distracting websites</li>
            <li>Creating a focused browsing environment</li>
            <li>Blocking malicious or unwanted sites</li>
          </ul>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <CheckCircle2 className="h-3.5 w-3.5 text-heta-accent" />
            <span>How to use:</span>
          </div>
          <ol className="list-inside list-decimal space-y-0.5 pl-1">
            <li>Add domains to your block list using the input field above</li>
            <li>
              Click the <strong>Save</strong> button to apply blocking rules
            </li>
            <li>
              The browser will actively prevent connections to these domains
            </li>
            <li>Both incoming and outgoing requests are blocked</li>
          </ol>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <Globe className="h-3.5 w-3.5 text-heta-accent" />
            <span>Features:</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 pl-1">
            <li>
              Block main domains and all subdomains (e.g.{" "}
              <code>example.com</code> blocks <code>www.example.com</code>)
            </li>
            <li>Block all resource types (pages, scripts, images, etc.)</li>
            <li>Edit, toggle, or remove domains from your block list</li>
            <li>Clear all domains at once with the Clear button</li>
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
