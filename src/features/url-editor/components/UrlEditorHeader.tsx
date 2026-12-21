import { HelpCircle, RotateCcw } from "lucide-react"

import { IconButton } from "../../../ui"

interface UrlEditorHeaderProps {
  paramCount: number
  onReload: () => void
  onOpenInfo: () => void
}

export const UrlEditorHeader = ({
  paramCount,
  onReload,
  onOpenInfo
}: UrlEditorHeaderProps) => {
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <h2 className="shrink-0 text-sm font-bold text-heta-text">
          URL Editor
        </h2>

        <div className="inline-flex items-center overflow-hidden rounded-full border border-heta-border bg-heta-surface-subtle font-mono text-[11px]">
          <span className="bg-teal-100 px-2 py-0.5 font-bold text-teal-800 dark:bg-teal-500/20 dark:text-teal-300">
            {paramCount} {paramCount === 1 ? "param" : "params"}
          </span>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <IconButton
          onClick={onReload}
          title="Reload URL from active tab"
          tone="neutral"
          variant="outline">
          <RotateCcw className="h-3.5 w-3.5" />
        </IconButton>

        <IconButton
          onClick={onOpenInfo}
          title="About URL Editor feature"
          tone="sky"
          variant="outline">
          <HelpCircle className="h-4 w-4" />
        </IconButton>
      </div>
    </div>
  )
}
