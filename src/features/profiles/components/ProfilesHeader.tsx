import { Download, HelpCircle, Plus, Upload, Users } from "lucide-react"
import { useRef } from "react"

import { useTranslation } from "../../../core/i18n/react"
import { Button, IconButton, StatCapsule } from "../../../ui"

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
  const { t, tPlural } = useTranslation()
  const fileInputRef = useRef<HTMLInputElement>(null)

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <h2 className="shrink-0 text-sm font-bold text-heta-text">
          {t("profiles.title")}
        </h2>

        <StatCapsule
          segments={[
            {
              id: "profiles",
              icon: <Users className="h-3 w-3" />,
              value: profileCount,
              label: tPlural("profiles.capsule.profiles", profileCount),
              tone: "accent"
            }
          ]}
        />
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <IconButton
          onClick={onOpenInfo}
          title={t("profiles.aboutTitle")}
          tone="sky"
          variant="outline">
          <HelpCircle className="h-4 w-4" />
        </IconButton>

        <IconButton
          aria-label={t("profiles.header.exportAllAria")}
          disabled={profileCount === 0}
          onClick={onExportAll}
          title={
            profileCount === 0
              ? t("profiles.header.exportEmptyTitle")
              : t("profiles.header.exportAllAria")
          }
          tone="neutral"
          variant="outline">
          <Download className="h-4 w-4" />
        </IconButton>

        <IconButton
          onClick={() => fileInputRef.current?.click()}
          title={t("profiles.header.importTitle")}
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
          <span>{t("common.actions.create")}</span>
        </Button>
      </div>
    </div>
  )
}
