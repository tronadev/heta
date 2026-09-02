import {
  Code2,
  ExternalLink,
  FileText,
  Globe,
  Info,
  Package,
  ShieldCheck,
  X
} from "lucide-react"

import {
  APP_ASSETS,
  APP_DESCRIPTION,
  APP_NAME,
  ATTRIBUTIONS,
  PROJECT_LINKS
} from "../../../core"
import { Badge, Button, Modal } from "../../../ui"

interface AboutModalProps {
  open: boolean
  onClose: () => void
}

export const AboutModal = ({ open, onClose }: AboutModalProps) => {
  return (
    <Modal className="max-h-[530px] max-w-[470px]" onClose={onClose} open={open}>
      {/* Soft Pastel Header */}
      <div className="relative border-b border-teal-100/80 bg-teal-50/85 px-4 py-3 text-slate-800">
        <button
          className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 transition hover:bg-teal-100 hover:text-slate-700"
          onClick={onClose}
          title="Close (` or Esc)"
          type="button">
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3">
          <img
            alt="Heta"
            className="h-10 w-10 rounded-xl shadow-xs"
            src={APP_ASSETS.APP_ICON}
          />
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold tracking-tight text-slate-800">
                {APP_NAME}
              </h2>
              <Badge className="bg-teal-100 font-mono text-[9.5px] text-teal-800">
                v{PROJECT_LINKS.VERSION}
              </Badge>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500">
              Tab Helper & Workspace Organizer
            </p>
          </div>
        </div>
      </div>

      {/* Modal Body (Scrollable Container) */}
      <div className="flex-1 space-y-4 overflow-y-auto p-4 text-xs text-slate-600">
        {/* About Section */}
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <Info className="h-3.5 w-3.5 text-teal-600" />
            <span>About</span>
          </div>
          <p className="leading-relaxed text-slate-600">{APP_DESCRIPTION}</p>
          <p className="text-[11px] text-slate-400">
            Author:{" "}
            <strong className="text-slate-600">{PROJECT_LINKS.AUTHOR}</strong> •
            License:{" "}
            <strong className="text-slate-600">{PROJECT_LINKS.LICENSE}</strong>
          </p>
        </div>

        <hr className="border-slate-100" />

        {/* Links Section (4 links) */}
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-slate-800">
            <Code2 className="h-3.5 w-3.5 text-teal-600" />
            <span>Links & Legal</span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {/* GitHub */}
            <a
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/90 px-2.5 py-1.5 font-medium text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 shadow-2xs"
              href={PROJECT_LINKS.GITHUB}
              rel="noopener noreferrer"
              target="_blank">
              <svg className="h-3.5 w-3.5 fill-current shrink-0" viewBox="0 0 24 24">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
              </svg>
              <span className="truncate text-xs">Source Code</span>
              <ExternalLink className="ml-auto h-3 w-3 opacity-50 shrink-0" />
            </a>

            {/* Home Page */}
            <a
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/90 px-2.5 py-1.5 font-medium text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 shadow-2xs"
              href={PROJECT_LINKS.HOMEPAGE}
              rel="noopener noreferrer"
              target="_blank">
              <Globe className="h-3.5 w-3.5 text-teal-600 shrink-0" />
              <span className="truncate text-xs">Home Page</span>
              <ExternalLink className="ml-auto h-3 w-3 opacity-50 shrink-0" />
            </a>

            {/* Terms of Service */}
            <a
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/90 px-2.5 py-1.5 font-medium text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 shadow-2xs"
              href={PROJECT_LINKS.TERMS}
              rel="noopener noreferrer"
              target="_blank">
              <FileText className="h-3.5 w-3.5 text-amber-600 shrink-0" />
              <span className="truncate text-xs">Terms of Service</span>
              <ExternalLink className="ml-auto h-3 w-3 opacity-50 shrink-0" />
            </a>

            {/* Privacy Policy */}
            <a
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/90 px-2.5 py-1.5 font-medium text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 shadow-2xs"
              href={PROJECT_LINKS.PRIVACY}
              rel="noopener noreferrer"
              target="_blank">
              <ShieldCheck className="h-3.5 w-3.5 text-sky-600 shrink-0" />
              <span className="truncate text-xs">Privacy Policy</span>
              <ExternalLink className="ml-auto h-3 w-3 opacity-50 shrink-0" />
            </a>
          </div>
        </div>

        <hr className="border-slate-100" />

        {/* Attributions Section (expanded naturally in modal body) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 font-bold text-slate-800">
              <Package className="h-3.5 w-3.5 text-teal-600" />
              <span>Open Source Attributions</span>
            </div>
            <span className="text-[10px] text-slate-400">
              {ATTRIBUTIONS.length} libraries
            </span>
          </div>

          <div className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/80 p-2">
            {ATTRIBUTIONS.map((lib) => (
              <a
                className="group block rounded-lg bg-white p-2 shadow-xs transition hover:border-teal-200 hover:shadow-sm"
                href={lib.url}
                key={lib.name}
                rel="noopener noreferrer"
                target="_blank">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-semibold text-slate-800 group-hover:text-teal-700">
                    {lib.name}
                  </span>
                  <div className="flex items-center gap-1">
                    <span className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[9px] text-slate-500">
                      {lib.version}
                    </span>
                    <span className="rounded bg-teal-50 px-1 py-0.5 text-[9px] font-medium text-teal-700">
                      {lib.license}
                    </span>
                  </div>
                </div>
                <p className="mt-0.5 text-[10.5px] leading-tight text-slate-500">
                  {lib.description}
                </p>
              </a>
            ))}
          </div>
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
