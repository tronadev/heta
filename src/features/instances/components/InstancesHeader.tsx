import { HelpCircle, Layers, Plus } from "lucide-react"

import { useTranslation } from "../../../core/i18n/react"
import { Button, IconButton, StatCapsule } from "../../../ui"

interface InstancesHeaderProps {
  instanceCount: number
  onOpenInfo: () => void
  onOpenCreate: () => void
}

export const InstancesHeader = ({
  instanceCount,
  onOpenInfo,
  onOpenCreate
}: InstancesHeaderProps) => {
  const { t, tPlural } = useTranslation()

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <h2 className="shrink-0 text-sm font-bold text-heta-text">
          {t("instances.title")}
        </h2>

        <StatCapsule
          segments={[
            {
              id: "instances",
              icon: <Layers className="h-3 w-3" />,
              value: instanceCount,
              label: tPlural("instances.capsule.instances", instanceCount),
              tone: "accent"
            }
          ]}
        />
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <IconButton
          onClick={onOpenInfo}
          title={t("instances.aboutTitle")}
          tone="sky"
          variant="outline">
          <HelpCircle className="h-4 w-4" />
        </IconButton>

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
