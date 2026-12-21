import { CheckCircle2, Lock, Shield, ShieldAlert } from "lucide-react"

import { Button, Modal, ModalFooter, ModalHeader } from "../../../ui"

interface FreezeTabInfoDialogProps {
  open: boolean
  onClose: () => void
}

export const FreezeTabInfoDialog = ({
  open,
  onClose
}: FreezeTabInfoDialogProps) => {
  return (
    <Modal
      className="max-h-[520px] max-w-[460px]"
      onClose={onClose}
      open={open}>
      <ModalHeader
        closeTitle="Close (`)"
        description="Lock tabs to prevent unwanted redirects or preserve exact page states"
        icon={<Shield className="h-4 w-4" />}
        onClose={onClose}
        title="Freeze Tab & Protection Modes"
      />

      <div className="flex-1 divide-y divide-heta-border-subtle overflow-y-auto px-4 text-xs text-heta-text-secondary">
        <div className="space-y-1.5 py-3">
          <div className="flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-400">
            <Lock className="h-3.5 w-3.5" />
            <span>Freeze Mode [Badge: F]</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            Completely freezes the tab at the current URL via browser
            Declarative Net Request rules.
          </p>
          <ul className="list-inside list-disc space-y-0.5 pl-1 text-[11px] text-heta-muted">
            <li>
              Blocks <strong>ALL</strong> top-level navigations & page exits.
            </li>
            <li>
              Blocks link clicks, timer redirects, JavaScript navigations, and
              HTTP 302s.
            </li>
            <li>
              Ideal for preventing unwanted ads or popunders from navigating
              your tab away.
            </li>
          </ul>
        </div>

        <div className="space-y-1.5 py-3">
          <div className="flex items-center gap-1.5 font-bold text-violet-700 dark:text-violet-400">
            <ShieldAlert className="h-3.5 w-3.5" />
            <span>Anti-Redirect Mode [Badge: A]</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            Smart protection mode that distinguishes user clicks from automatic
            redirects.
          </p>
          <ul className="list-inside list-disc space-y-0.5 pl-1 text-[11px] text-heta-muted">
            <li>
              Blocks automatic redirects (JS location assignments, meta refresh,
              background timer scripts).
            </li>
            <li>
              Allows you to interactively click links and submit forms normally.
            </li>
            <li>
              Automatically updates the locked destination URL when you actively
              navigate.
            </li>
          </ul>
        </div>

        <div className="space-y-1 py-3">
          <div className="flex items-center gap-1.5 font-bold text-heta-text">
            <CheckCircle2 className="h-3.5 w-3.5 text-heta-accent" />
            <span>Toolbar Badge Indicator:</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            The extension icon on your browser toolbar will display an orange{" "}
            <strong className="text-amber-700 dark:text-amber-400">F</strong>{" "}
            badge for Freeze Mode or a violet{" "}
            <strong className="text-violet-700 dark:text-violet-400">A</strong>{" "}
            badge for Anti-Redirect Mode whenever you switch to a protected tab.
          </p>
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
