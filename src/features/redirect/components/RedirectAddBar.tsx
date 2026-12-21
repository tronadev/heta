import { ListPlus, Plus } from "lucide-react"

import { Button, IconButton, Input } from "../../../ui"

interface RedirectAddBarProps {
  fromUrl: string
  toUrl: string
  onFromUrlChange: (value: string) => void
  onToUrlChange: (value: string) => void
  onAdd: () => void
  onOpenBulkAdd: () => void
}

export const RedirectAddBar = ({
  fromUrl,
  toUrl,
  onFromUrlChange,
  onToUrlChange,
  onAdd,
  onOpenBulkAdd
}: RedirectAddBarProps) => {
  return (
    <div className="flex items-center gap-1.5">
      <Input
        className="h-8 flex-1 px-2.5 py-1 text-xs"
        onChange={(event) => onFromUrlChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            onAdd()
          }
        }}
        placeholder="From pattern (e.g. *.ads.com)"
        value={fromUrl}
      />
      <Input
        className="h-8 flex-1 px-2.5 py-1 text-xs"
        onChange={(event) => onToUrlChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            onAdd()
          }
        }}
        placeholder="To URL (e.g. google.com)"
        value={toUrl}
      />
      <Button
        className="h-8 gap-1 bg-teal-600 px-2.5 font-semibold text-white shadow-xs hover:bg-teal-700"
        onClick={onAdd}
        size="sm"
        type="button">
        <Plus className="h-3.5 w-3.5" />
        <span>Add</span>
      </Button>
      <IconButton
        onClick={onOpenBulkAdd}
        title="Add multiple redirect rules (Bulk Add)"
        tone="teal"
        variant="outline">
        <ListPlus className="h-4 w-4 text-teal-600" />
      </IconButton>
    </div>
  )
}
