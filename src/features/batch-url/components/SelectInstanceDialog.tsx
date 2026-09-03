import { Check, Layers, X } from "lucide-react"
import { useEffect, useState } from "react"

import type { InstanceRecord } from "../../../core"
import { Alert, Badge, Button, Modal } from "../../../ui"
import { INSTANCE_ICON_MAP } from "../../instances/components/InstanceFormDialog"

interface SelectInstanceDialogProps {
  open: boolean
  instances: InstanceRecord[]
  urlCount: number
  onClose: () => void
  onConfirm: (instanceId: string) => Promise<void>
}

export const SelectInstanceDialog = ({
  open,
  instances,
  urlCount,
  onClose,
  onConfirm
}: SelectInstanceDialogProps) => {
  const [selectedId, setSelectedId] = useState<string>("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setSelectedId(instances[0]?.id ?? "")
      setBusy(false)
    }
  }, [open, instances])

  const handleConfirm = async () => {
    if (!selectedId || busy) return
    setBusy(true)
    try {
      await onConfirm(selectedId)
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Modal
      className="max-h-[460px] max-w-[420px]"
      onClose={onClose}
      open={open}>
      {/* Header */}
      <div className="relative border-b border-teal-100/80 bg-teal-50/85 px-4 py-3 text-slate-800">
        <button
          className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 transition hover:bg-teal-100 hover:text-slate-700"
          onClick={onClose}
          title="Close (` or Esc)"
          type="button">
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-100 text-teal-700 shadow-2xs">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              Add to Existing Instance
            </h2>
            <p className="text-[11px] text-slate-500">
              Select an instance to append {urlCount} URL(s)
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5 text-xs text-slate-600">
        {instances.length === 0 ? (
          <Alert tone="info">
            No instances found. Please create a new instance first.
          </Alert>
        ) : (
          <div className="space-y-1.5">
            {instances.map((inst) => {
              const IconComp = INSTANCE_ICON_MAP[inst.icon] ?? Layers
              const isSelected = selectedId === inst.id

              return (
                <button
                  className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition-all ${
                    isSelected
                      ? "border-teal-500 bg-teal-50/60 shadow-xs ring-1 ring-teal-500"
                      : "border-slate-200/80 bg-white hover:border-teal-200 hover:bg-slate-50/70"
                  }`}
                  key={inst.id}
                  onClick={() => setSelectedId(inst.id)}
                  type="button">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white shadow-2xs"
                      style={{ backgroundColor: inst.color || "#0f766e" }}>
                      <IconComp className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold text-xs text-slate-800 truncate">
                          {inst.name}
                        </span>
                      </div>
                      <span className="text-[10.5px] text-slate-400">
                        {inst.tabs.length} tab(s)
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 flex items-center gap-1">
                    {isSelected ? (
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-teal-600 text-white">
                        <Check className="h-3 w-3" />
                      </div>
                    ) : (
                      <Badge className="bg-slate-100 text-[10px] text-slate-500 font-mono">
                        {inst.tabs.length}
                      </Badge>
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/75 p-3">
        <Button disabled={busy} onClick={onClose} size="sm" variant="ghost">
          Cancel
        </Button>
        <Button
          disabled={busy || instances.length === 0 || !selectedId}
          onClick={() => {
            void handleConfirm()
          }}
          size="sm">
          {busy ? "Adding..." : "Confirm"}
        </Button>
      </div>
    </Modal>
  )
}
