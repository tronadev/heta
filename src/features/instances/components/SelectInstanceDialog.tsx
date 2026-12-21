import { Check, Layers } from "lucide-react"
import { useEffect, useState } from "react"

import type { InstanceRecord } from "../../../core"
import {
  Alert,
  Badge,
  Button,
  Modal,
  ModalFooter,
  ModalHeader
} from "../../../ui"
import { INSTANCE_ICON_MAP } from "./InstanceFormDialog"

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
      <ModalHeader
        description={`Select an instance to append ${urlCount} URL(s)`}
        icon={<Layers className="h-4 w-4" />}
        onClose={onClose}
        title="Add to Existing Instance"
      />

      <div className="flex-1 overflow-y-auto p-4 text-xs text-heta-text-secondary">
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
                  className={`flex w-full items-center justify-between rounded-lg border p-2.5 text-left transition ${
                    isSelected
                      ? "border-teal-500 bg-heta-primary-soft"
                      : "border-heta-border bg-heta-surface hover:bg-heta-surface-subtle/60"
                  }`}
                  key={inst.id}
                  onClick={() => setSelectedId(inst.id)}
                  type="button">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-white"
                      style={{ backgroundColor: inst.color || "#0f766e" }}>
                      <IconComp className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="block truncate text-xs font-semibold text-heta-text">
                        {inst.name}
                      </span>
                      <span className="text-[10.5px] text-heta-muted">
                        {inst.tabs.length} tab(s)
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    {isSelected ? (
                      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-heta-primary text-white">
                        <Check className="h-3 w-3" />
                      </div>
                    ) : (
                      <Badge className="font-mono text-[10px]">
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

      <ModalFooter>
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
      </ModalFooter>
    </Modal>
  )
}
