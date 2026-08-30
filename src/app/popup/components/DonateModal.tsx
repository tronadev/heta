import { Coffee, ExternalLink, Heart, Sparkles, X } from "lucide-react"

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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-xs"
      onClick={onClose}>
      <div
        className="flex w-full max-w-[390px] flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}>
        {/* Soft Pastel Header */}
        <div className="relative border-b border-rose-100 bg-rose-50/85 px-4 py-3 text-slate-800">
          <button
            className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 transition hover:bg-rose-100 hover:text-slate-700"
            onClick={onClose}
            title="Close"
            type="button">
            <X className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
              <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            </div>
            <div>
              <h2 className="text-sm font-bold tracking-tight text-slate-800">
                Support Development
              </h2>
              <p className="text-[11px] text-slate-500">
                Help keep Heta free and actively maintained
              </p>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="space-y-3 p-4 text-xs text-slate-600">
          <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-2.5 border border-slate-200/60">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
            <p className="text-[11px] leading-relaxed text-slate-600">
              If you find Heta helpful for your daily workflow, consider
              supporting the project!
            </p>
          </div>

          <div className="space-y-2 pt-1">
            {/* Buy Me A Coffee Button */}
            <a
              className="flex items-center justify-center gap-2 rounded-xl bg-[#FFDD00] px-4 py-2.5 font-bold text-slate-900 shadow-xs transition hover:bg-[#ffea4d] hover:shadow-sm"
              href={DONATION_LINKS.BUY_ME_A_COFFEE}
              rel="noopener noreferrer"
              target="_blank">
              <Coffee className="h-4 w-4 text-slate-900" />
              <span>Buy Me a Coffee</span>
            </a>

            {/* GitHub Sponsors Button */}
            <a
              className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 font-bold text-white shadow-xs transition hover:bg-slate-800 hover:shadow-sm"
              href={DONATION_LINKS.GITHUB_SPONSORS}
              rel="noopener noreferrer"
              target="_blank">
              <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span>GitHub Sponsors</span>
            </a>

            {/* Official Sponsor Page Button */}
            <a
              className="flex items-center justify-center gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-4 py-2 font-semibold text-teal-800 transition hover:bg-teal-100/70"
              href={DONATION_LINKS.AUTHOR_SPONSOR}
              rel="noopener noreferrer"
              target="_blank">
              <Heart className="h-3.5 w-3.5 text-rose-500" />
              <span>Support Author</span>
              <ExternalLink className="h-3 w-3 opacity-60" />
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
