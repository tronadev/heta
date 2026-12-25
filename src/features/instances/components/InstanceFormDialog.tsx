import { Check, Edit2, PlusCircle } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import {
  DEFAULT_INSTANCE_COLOR,
  DEFAULT_INSTANCE_ICON,
  INSTANCE_COLORS,
  INSTANCE_ICONS,
  resolveLocalizedMessage,
  validateInstanceName,
  type InstanceRecord
} from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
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
import { getInstanceIcon } from "../instanceIcons"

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
  showCaptureTabsOption?: boolean
  onClose: () => void
  onSubmit: (data: InstanceFormData) => Promise<void>
}

export const InstanceFormDialog = ({
  open,
  instance,
  showCaptureTabsOption = true,
  onClose,
  onSubmit
}: InstanceFormDialogProps) => {
  const { t } = useTranslation()
  const isEdit = Boolean(instance)
  const [name, setName] = useState("")
  const [color, setColor] = useState<string>(DEFAULT_INSTANCE_COLOR)
  const [icon, setIcon] = useState<string>(DEFAULT_INSTANCE_ICON)
  const [withCurrentTabs, setWithCurrentTabs] = useState(showCaptureTabsOption)
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      if (instance) {
        setName(instance.name)
        setColor(instance.color || DEFAULT_INSTANCE_COLOR)
        setIcon(instance.icon || DEFAULT_INSTANCE_ICON)
        setWithCurrentTabs(false)
      } else {
        setName("")
        setColor(DEFAULT_INSTANCE_COLOR)
        setIcon(DEFAULT_INSTANCE_ICON)
        setWithCurrentTabs(showCaptureTabsOption)
      }
      setError("")
      setBusy(false)
    }
  }, [open, instance, showCaptureTabsOption])

  const handleSubmit = useCallback(async () => {
    if (busy || !name.trim()) return

    const validation = validateInstanceName(name)
    if (!validation.valid) {
      setError(
        resolveLocalizedMessage(
          validation,
          t,
          t("instances.formDialog.invalidName")
        )
      )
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
            ? t("instances.formDialog.updateFailed")
            : t("instances.formDialog.createFailed")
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
    t,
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
        closeAriaLabel={t("common.modal.close")}
        closeTitle={t("common.modal.closeWithKey")}
        description={
          isEdit
            ? t("instances.formDialog.editDescription")
            : t("instances.formDialog.createDescription")
        }
        icon={
          isEdit ? (
            <Edit2 className="h-4 w-4" />
          ) : (
            <PlusCircle className="h-4 w-4" />
          )
        }
        onClose={onClose}
        title={
          isEdit
            ? t("instances.formDialog.editTitle")
            : t("instances.formDialog.createTitle")
        }
      />

      {/* Modal Body */}
      <div className="space-y-3.5 p-4 text-xs">
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-heta-text-secondary">
            {t("instances.formDialog.nameLabel")}
          </label>
          <Input
            autoFocus
            onChange={(event) => {
              setName(event.target.value)
              if (error) setError("")
            }}
            placeholder={t("instances.formDialog.namePlaceholder")}
            value={name}
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-[11px] font-semibold text-heta-text-secondary">
            {t("instances.formDialog.colorLabel")}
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
            {t("instances.formDialog.iconLabel")}
          </label>
          <div className="flex flex-wrap gap-1.5">
            {INSTANCE_ICONS.map((ic) => {
              const IconComponent = getInstanceIcon(ic)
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

        {!isEdit && showCaptureTabsOption ? (
          <div className="pt-1">
            <Checkbox
              checked={withCurrentTabs}
              label={t("instances.formDialog.withCurrentTabs")}
              onChange={(event) => setWithCurrentTabs(event.target.checked)}
            />
          </div>
        ) : null}

        {error ? <Alert tone="error">{error}</Alert> : null}
      </div>

      <ModalFooter>
        <Button disabled={busy} onClick={onClose} size="sm" variant="ghost">
          {t("common.actions.cancel")}
        </Button>
        <Button
          disabled={busy || !name.trim()}
          onClick={() => {
            void handleSubmit()
          }}
          size="sm">
          {busy
            ? isEdit
              ? t("common.states.saving")
              : t("common.states.creating")
            : isEdit
              ? t("common.actions.saveChanges")
              : t("instances.formDialog.createButton")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
