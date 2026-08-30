import { Coffee, Heart, Sparkles, X, Zap } from "lucide-react"

import { DONATION_LINKS } from "../../../core"
import { Button } from "../../../ui"

interface DonateModalProps {
  open: boolean
  onClose: () => void
}

export const DonateModal = ({ open, onClose }: DonateModalProps) => {
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-sm"
      onClick={onClose}>
      <div
        className="flex w-full max-w-[380px] flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}>
        {/* Header with Warm Gradient */}
        <div className="relative bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500 p-3.5 text-white">
          <button
            className="absolute right-3 top-3 rounded-lg p-1 text-white/80 transition hover:bg-white/20 hover:text-white"
            onClick={onClose}
            title="Close"
            type="button">
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 shadow-inner backdrop-blur-md">
              <Heart className="h-5 w-5 fill-white text-white" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight">Support Development</h2>
              <p className="text-[11px] text-rose-100">
                Help keep Heta free and actively maintained
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="space-y-3.5 p-4 text-xs text-slate-600">
          <div className="flex items-start gap-2 rounded-xl bg-amber-50/70 p-2.5 border border-amber-200/50">
            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="text-[11px] leading-relaxed text-amber-900">
              If you find Heta helpful for your daily workflow, consider supporting development!
            </p>
          </div>

          <div className="space-y-2 pt-1">
            {/* Buy Me A Coffee Button */}
            <a
              className="flex items-center justify-center gap-2 rounded-xl bg-[#FFDD00] px-4 py-2.5 font-bold text-slate-900 shadow-sm transition hover:bg-[#ffea4d] hover:shadow"
              href={DONATION_LINKS.BUY_ME_A_COFFEE}
              rel="noopener noreferrer"
              target="_blank">
              <Coffee className="h-4 w-4" />
              <span>Buy Me a Coffee</span>
            </a>

            {/* GitHub Action / Sponsor Button */}
            <a
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 font-bold text-white shadow-sm transition hover:bg-slate-800 hover:shadow"
              href={DONATION_LINKS.GITHUB_ACTION}
              rel="noopener noreferrer"
              target="_blank">
              <Zap className="h-4 w-4 text-amber-400" />
              <span>GitHub Action</span>
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-100 bg-slate-50/75 p-2.5">
          <Button onClick={onClose} size="sm" variant="ghost">
            Close
          </Button>
        </div>
      </div>
    </div>
  )
}
