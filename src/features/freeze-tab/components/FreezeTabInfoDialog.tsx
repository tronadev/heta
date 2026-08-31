import { CheckCircle2, Lock, Shield, ShieldAlert, X } from "lucide-react"

import { Button, Modal } from "../../../ui"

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
      {/* Header */}
      <div className="relative border-b border-cyan-100/80 bg-cyan-50/85 px-4 py-3 text-slate-800">
        <button
          className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 transition hover:bg-cyan-100 hover:text-slate-700"
          onClick={onClose}
          title="Close (`)"
          type="button">
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700">
            <Shield className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              Freeze Tab & Protection Modes
            </h2>
            <p className="text-[11px] text-slate-500">
              Lock tabs to prevent unwanted redirects or preserve exact page
              states
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 space-y-3.5 overflow-y-auto p-4 text-xs text-slate-600">
        {/* Freeze Mode Explanation */}
        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-amber-900">
            <Lock className="h-3.5 w-3.5 text-amber-600" />
            <span>Freeze Mode [Badge: F]</span>
          </div>
          <p className="text-[11.5px] leading-relaxed text-amber-900/90">
            Completely freezes the tab at the current URL via browser
            Declarative Net Request rules.
          </p>
          <ul className="list-inside list-disc space-y-0.5 text-[11px] text-amber-800/90 pl-1">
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

        {/* Anti-Redirect Mode Explanation */}
        <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 font-bold text-violet-900">
            <ShieldAlert className="h-3.5 w-3.5 text-violet-600" />
            <span>Anti-Redirect Mode [Badge: A]</span>
          </div>
          <p className="text-[11.5px] leading-relaxed text-violet-900/90">
            Smart protection mode that distinguishes user clicks from automatic
            redirects.
          </p>
          <ul className="list-inside list-disc space-y-0.5 text-[11px] text-violet-800/90 pl-1">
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

        {/* Toolbar Badge Note */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
            <span>Toolbar Badge Indicator:</span>
          </div>
          <p className="text-slate-600 text-[11.5px]">
            The extension icon on your browser toolbar will display an orange{" "}
            <strong className="text-amber-700">F</strong> badge for Freeze Mode
            or a violet <strong className="text-violet-700">A</strong> badge for
            Anti-Redirect Mode whenever you switch to a protected tab.
          </p>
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
