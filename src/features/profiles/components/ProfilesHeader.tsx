import { Download, HelpCircle, Plus, Upload } from "lucide-react"
import { useRef } from "react"

import { Button, IconButton } from "../../../ui"

interface ProfilesHeaderProps {
  profileCount: number
  onOpenInfo: () => void
  onExportAll: () => void
  onImportFile: (file: File) => void
  onOpenCreate: () => void
}

export const ProfilesHeader = ({
  profileCount,
  onOpenInfo,
  onExportAll,
  onImportFile,
  onOpenCreate
}: ProfilesHeaderProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <h2 className="shrink-0 text-sm font-bold text-heta-text">
          Profile Manager
        </h2>

        <div className="inline-flex items-center overflow-hidden rounded-full border border-heta-border bg-heta-surface-subtle font-mono text-[11px]">
          <span className="bg-teal-100 px-2 py-0.5 font-bold text-teal-800 dark:bg-teal-500/20 dark:text-teal-300">
            {profileCount} {profileCount === 1 ? "profile" : "profiles"}
          </span>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <IconButton
          onClick={onOpenInfo}
          title="About Profile Manager feature"
          tone="sky"
          variant="outline">
          <HelpCircle className="h-4 w-4" />
        </IconButton>

        <IconButton
          aria-label="Export all profiles to JSON"
          disabled={profileCount === 0}
          onClick={onExportAll}
          title={
            profileCount === 0
              ? "No profiles to export"
              : "Export all profiles to JSON"
          }
          tone="neutral"
          variant="outline">
          <Download className="h-4 w-4" />
        </IconButton>

        <IconButton
          onClick={() => fileInputRef.current?.click()}
          title="Import profiles from JSON"
          tone="neutral"
          variant="outline">
          <Upload className="h-4 w-4" />
        </IconButton>

        <input
          accept="application/json"
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0]
            if (file) {
              onImportFile(file)
            }
            if (event.target) {
              event.target.value = ""
            }
          }}
          ref={fileInputRef}
          type="file"
        />

        <Button
          className="h-8 gap-1 px-2.5 font-semibold"
          onClick={onOpenCreate}
          size="sm"
          type="button">
          <Plus className="h-3.5 w-3.5" />
          <span>Create</span>
        </Button>
      </div>
    </div>
  )
}
