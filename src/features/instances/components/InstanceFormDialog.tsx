import {
  Bookmark,
  Briefcase,
  Camera,
  Check,
  Code2,
  Edit2,
  Gamepad2,
  Home,
  LayoutGrid,
  Music,
  PlusCircle,
  ShoppingBag,
  Star
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import {
  INSTANCE_COLORS,
  INSTANCE_ICONS,
  type InstanceRecord
} from "../../../core"
import {
  Alert,
  Button,
  Checkbox,
  Input,
  Modal,
  ModalFooter,
  ModalHeader,
  useKeyboardShortcuts
} from "../../../ui"
import { validateInstanceName } from "../instanceService"

export const INSTANCE_ICON_MAP: Record<
  string,
  React.ComponentType<{ className?: string; style?: React.CSSProperties }>
> = {
  grid: LayoutGrid,
  briefcase: Briefcase,
  home: Home,
  code: Code2,
  bookmark: Bookmark,
  "shopping-bag": ShoppingBag,
  "gamepad-2": Gamepad2,
  "music-2": Music,
  camera: Camera,
  star: Star
}

export interface InstanceFormData {
  id?: string
  name: string
  color: string
  icon: string
  withCurrentTabs?: boolean
}

interface InstanceFormDialogProps {
  open: boolean
  instance?: InstanceRecord | null
  initialWithCurrentTabs?: boolean
  disableWithCurrentTabs?: boolean
  onClose: () => void
  onSubmit: (data: InstanceFormData) => Promise<void>
}

export const InstanceFormDialog = ({
  open,
  instance,
  initialWithCurrentTabs = true,
  disableWithCurrentTabs = false,
  onClose,
  onSubmit
}: InstanceFormDialogProps) => {
  const isEdit = Boolean(instance)
  const [name, setName] = useState("")
  const [color, setColor] = useState<string>(INSTANCE_COLORS[0])
  const [icon, setIcon] = useState<string>(INSTANCE_ICONS[0])
  const [withCurrentTabs, setWithCurrentTabs] = useState(
    disableWithCurrentTabs ? false : initialWithCurrentTabs
  )
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      if (instance) {
        setName(instance.name)
        setColor(instance.color || INSTANCE_COLORS[0])
        setIcon(instance.icon || INSTANCE_ICONS[0])
        setWithCurrentTabs(false)
      } else {
        setName("")
        setColor(INSTANCE_COLORS[0])
        setIcon(INSTANCE_ICONS[0])
        setWithCurrentTabs(
          disableWithCurrentTabs ? false : initialWithCurrentTabs
        )
      }
      setError("")
      setBusy(false)
    }
  }, [open, instance, initialWithCurrentTabs, disableWithCurrentTabs])

  const handleSubmit = useCallback(async () => {
    if (busy || !name.trim()) return

    const validation = validateInstanceName(name)
    if (!validation.valid) {
      setError(validation.error ?? "Invalid instance name.")
      return
    }

    setBusy(true)
    setError("")
    try {
      await onSubmit({
        id: instance?.id,
        name: name.trim(),
        color,
        icon,
        withCurrentTabs: !isEdit ? withCurrentTabs : false
      })
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEdit
            ? "Failed to update instance."
            : "Failed to create instance."
      )
    } finally {
      setBusy(false)
    }
  }, [
    busy,
    color,
    icon,
    instance?.id,
    isEdit,
    name,
    onClose,
    onSubmit,
    withCurrentTabs
  ])

  // Support Ctrl+Enter (or Cmd+Enter) to submit
  useKeyboardShortcuts(
    [
      {
        key: "Enter",
        ctrlOrMeta: true,
        handler: () => {
          void handleSubmit()
        }
      }
    ],
    { enabled: open }
  )

  return (
    <Modal className="max-w-[420px]" onClose={onClose} open={open}>
      <ModalHeader
        closeTitle="Close (`)"
        description={
          isEdit
            ? "Update instance name, color theme and icon"
            : "Save workspace tabs as a reusable snapshot"
        }
        icon={
          isEdit ? (
            <Edit2 className="h-4 w-4" />
          ) : (
            <PlusCircle className="h-4 w-4" />
          )
        }
        onClose={onClose}
        title={isEdit ? "Edit Instance" : "Create New Instance"}
      />

      {/* Modal Body */}
      <div className="space-y-3.5 p-4 text-xs">
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-heta-text-secondary">
            Instance Name
          </label>
          <Input
            autoFocus
            onChange={(event) => {
              setName(event.target.value)
              if (error) setError("")
            }}
            placeholder="e.g. Research, Work Project, Daily Reading"
            value={name}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold text-heta-text-secondary">
            Color Tag
          </label>
          <div className="flex flex-wrap gap-2">
            {INSTANCE_COLORS.map((c) => {
              const isSelected = c === color
              return (
                <button
                  className={`relative flex h-6 w-6 items-center justify-center rounded-full transition-transform hover:scale-110 ${
                    isSelected
                      ? "ring-2 ring-heta-text ring-offset-1 ring-offset-heta-surface"
                      : ""
                  }`}
                  key={c}
                  onClick={() => setColor(c)}
                  style={{ backgroundColor: c }}
                  type="button">
                  {isSelected ? <Check className="h-3 w-3 text-white" /> : null}
                </button>
              )
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold text-heta-text-secondary">
            Icon
          </label>
          <div className="flex flex-wrap gap-1.5">
            {INSTANCE_ICONS.map((ic) => {
              const IconComponent = INSTANCE_ICON_MAP[ic] ?? LayoutGrid
              const isSelected = ic === icon
              return (
                <button
                  className={`flex h-7 w-7 items-center justify-center rounded-lg border transition ${
                    isSelected
                      ? "border-teal-500 bg-heta-primary-soft text-heta-accent"
                      : "border-heta-border bg-heta-surface-subtle text-heta-muted hover:text-heta-text"
                  }`}
                  key={ic}
                  onClick={() => setIcon(ic)}
                  title={ic}
                  type="button">
                  <IconComponent className="h-3.5 w-3.5" />
                </button>
              )
            })}
          </div>
        </div>

        {!isEdit && !disableWithCurrentTabs ? (
          <div className="pt-1">
            <Checkbox
              checked={withCurrentTabs}
              label="Create with current open tabs"
              onChange={(event) => setWithCurrentTabs(event.target.checked)}
            />
          </div>
        ) : null}

        {error ? <Alert tone="error">{error}</Alert> : null}
      </div>

      <ModalFooter>
        <Button disabled={busy} onClick={onClose} size="sm" variant="ghost">
          Cancel
        </Button>
        <Button
          disabled={busy || !name.trim()}
          onClick={() => {
            void handleSubmit()
          }}
          size="sm">
          {busy
            ? isEdit
              ? "Saving..."
              : "Creating..."
            : isEdit
              ? "Save Changes"
              : "Create Instance"}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
