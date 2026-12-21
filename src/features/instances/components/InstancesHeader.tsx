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
        <h2 className="text-sm font-bold text-slate-800 shrink-0">
          Instance Manager
        </h2>

        <div className="inline-flex items-center overflow-hidden rounded-full border border-slate-200 bg-slate-50 text-[11px] font-mono shadow-2xs">
          <span className="bg-teal-100/90 px-2 py-0.5 font-bold text-teal-800">
            {instanceCount} {instanceCount === 1 ? "instance" : "instances"}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 ml-auto">
        <IconButton
          onClick={onOpenInfo}
          title="About Instance feature"
          tone="sky"
          variant="tinted">
          <HelpCircle className="h-4 w-4" />
        </IconButton>

        <Button
          className="h-8 px-2.5 gap-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold shadow-xs"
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
