import { Coffee, ExternalLink, Heart } from "lucide-react"

import { DONATION_LINKS } from "../../../core"
import { Button, Modal, ModalFooter, ModalHeader } from "../../../ui"

interface DonateModalProps {
  open: boolean
  onClose: () => void
}

export const DonateModal = ({ open, onClose }: DonateModalProps) => {
  return (
    <Modal className="max-w-[380px]" onClose={onClose} open={open}>
      <ModalHeader
        description="Help keep Heta free and actively maintained"
        icon={
          <Heart className="h-4 w-4 fill-rose-500 text-rose-500 dark:fill-rose-400 dark:text-rose-400" />
        }
        onClose={onClose}
        title="Support Development"
      />

      <div className="space-y-3 p-4 text-xs">
        <p className="leading-relaxed text-heta-text-secondary">
          If you find Heta helpful for your daily workflow, consider supporting
          the project!
        </p>

        <div className="space-y-2">
          <a
            className="flex items-center justify-center gap-2 rounded-lg bg-[#FFDD00] px-4 py-2 font-bold text-slate-900 transition hover:bg-[#f5d200]"
            href={DONATION_LINKS.BUY_ME_A_COFFEE}
            rel="noopener noreferrer"
            target="_blank">
            <Coffee className="h-4 w-4 text-slate-900" />
            <span>Buy Me a Coffee</span>
          </a>

          <a
            className="flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 font-bold text-white transition hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white"
            href={DONATION_LINKS.GITHUB_SPONSORS}
            rel="noopener noreferrer"
            target="_blank">
            <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <span>GitHub Sponsors</span>
          </a>

          <a
            className="flex items-center justify-center gap-2 rounded-lg border border-heta-border bg-transparent px-4 py-2 font-semibold text-heta-accent transition hover:border-teal-500/40 hover:bg-heta-primary-soft"
            href={DONATION_LINKS.AUTHOR_SPONSOR}
            rel="noopener noreferrer"
            target="_blank">
            <Heart className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
            <span>Support Author</span>
            <ExternalLink className="h-3 w-3 opacity-60" />
          </a>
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
