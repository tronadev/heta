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
import { getInstanceIcon } from "../instanceIcons"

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
              const IconComp = getInstanceIcon(inst.icon)
              const isSelected = selectedId === inst.id
              const accentColor = inst.color || "#0f766e"

              return (
                <button
                  className={`flex w-full cursor-pointer items-center justify-between rounded-md border px-2.5 py-2 text-left transition ${
                    isSelected
                      ? "border-teal-500 bg-heta-primary-soft"
                      : "border-heta-border bg-heta-surface hover:bg-heta-surface-subtle/60"
                  }`}
                  key={inst.id}
                  onClick={() => setSelectedId(inst.id)}
                  style={{
                    borderLeftWidth: "3px",
                    borderLeftColor: accentColor
                  }}
                  type="button">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <IconComp
                      className="h-5 w-5 shrink-0"
                      style={{ color: accentColor }}
                    />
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
