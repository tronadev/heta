import { CheckCircle2, Globe, HelpCircle, Shield, X } from "lucide-react"

import { Button, IconButton, Modal } from "../../../ui"

interface BlockSiteInfoDialogProps {
  open: boolean
  onClose: () => void
}

export const BlockSiteInfoDialog = ({ open, onClose }: BlockSiteInfoDialogProps) => {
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
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              Block Site Feature
            </h2>
            <p className="text-[11px] text-slate-500">
              Prevent access to specific domains across your browser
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
            <li>Blocking ads and tracking domains</li>
            <li>Preventing access to distracting websites</li>
            <li>Creating a focused browsing environment</li>
            <li>Blocking malicious or unwanted sites</li>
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
            <li>Add domains to your block list using the input field above</li>
            <li>Click the <strong>Save</strong> button to apply blocking rules</li>
            <li>The browser will actively prevent connections to these domains</li>
            <li>Both incoming and outgoing requests are blocked</li>
          </ol>
        </div>

        <hr className="border-slate-100" />

        {/* Features */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <Globe className="h-3.5 w-3.5 text-teal-600" />
            <span>Features:</span>
          </div>
          <ul className="list-inside list-disc space-y-0.5 text-slate-600 pl-1">
            <li>
              Block main domains and all subdomains (e.g. <code>example.com</code> blocks{" "}
              <code>www.example.com</code>)
            </li>
            <li>Block all resource types (pages, scripts, images, etc.)</li>
            <li>Edit, toggle, or remove domains from your block list</li>
            <li>Clear all domains at once with the Clear button</li>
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
