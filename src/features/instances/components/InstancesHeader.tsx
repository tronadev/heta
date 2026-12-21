import { HelpCircle, Plus } from "lucide-react"

import { Button, IconButton } from "../../../ui"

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
  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <h2 className="shrink-0 text-sm font-bold text-heta-text">
          Instance Manager
        </h2>

        <div className="inline-flex items-center overflow-hidden rounded-full border border-heta-border bg-heta-surface-subtle font-mono text-[11px]">
          <span className="bg-teal-100 px-2 py-0.5 font-bold text-teal-800 dark:bg-teal-500/20 dark:text-teal-300">
            {instanceCount} {instanceCount === 1 ? "instance" : "instances"}
          </span>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <IconButton
          onClick={onOpenInfo}
          title="About Instance feature"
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
          <span>Create</span>
        </Button>
      </div>
    </div>
  )
}
