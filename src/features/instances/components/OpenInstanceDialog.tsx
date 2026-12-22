import {
  AppWindow,
  FolderPlus,
  Layers,
  ListPlus,
  Replace
} from "lucide-react"
import { useCallback, useEffect, useState, type ComponentType } from "react"

import {
  getSavedGroupCount,
  isTabGroupsSupported,
  type InstanceOpenMode,
  type InstanceRecord
} from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
import {
  Button,
  cn,
  Modal,
  ModalFooter,
  ModalHeader,
  useKeyboardShortcuts
} from "../../../ui"

interface OpenModeOption {
  id: InstanceOpenMode
  labelKey: string
  descriptionKey: string
  icon: ComponentType<{ className?: string }>
}

const OPEN_MODE_OPTIONS: OpenModeOption[] = [
  {
    id: "append",
    labelKey: "instances.openDialog.modes.append.label",
    descriptionKey: "instances.openDialog.modes.append.description",
    icon: ListPlus
  },
  {
    id: "replace",
    labelKey: "instances.openDialog.modes.replace.label",
    descriptionKey: "instances.openDialog.modes.replace.description",
    icon: Replace
  },
  {
    id: "group",
    labelKey: "instances.openDialog.modes.group.label",
    descriptionKey: "instances.openDialog.modes.group.description",
    icon: Layers
  },
  {
    id: "new-window",
    labelKey: "instances.openDialog.modes.newWindow.label",
    descriptionKey: "instances.openDialog.modes.newWindow.description",
    icon: AppWindow
  }
]

interface OpenInstanceDialogProps {
  open: boolean
  instance: InstanceRecord | null
  defaultMode: InstanceOpenMode
  tabGroupsPermitted?: boolean
  busy?: boolean
  onClose: () => void
  onConfirm: (mode: InstanceOpenMode) => Promise<void>
}

export const OpenInstanceDialog = ({
  open,
  instance,
  defaultMode,
  tabGroupsPermitted = true,
  busy = false,
  onClose,
  onConfirm
}: OpenInstanceDialogProps) => {
  const { t, tPlural } = useTranslation()
  const canUseTabGroups = isTabGroupsSupported() || !tabGroupsPermitted
  const [selectedMode, setSelectedMode] =
    useState<InstanceOpenMode>(defaultMode)

  useEffect(() => {
    if (open) {
      const safeDefault: InstanceOpenMode =
        defaultMode === "group" && !canUseTabGroups ? "append" : defaultMode
      setSelectedMode(safeDefault)
    }
  }, [open, defaultMode, canUseTabGroups])

  const handleConfirm = useCallback(async () => {
    if (busy || !instance) return
    if (selectedMode === "group" && !canUseTabGroups) return
    await onConfirm(selectedMode)
  }, [busy, canUseTabGroups, instance, onConfirm, selectedMode])

  useKeyboardShortcuts(
    [
      {
        key: "Enter",
        handler: () => {
          void handleConfirm()
        }
      },
      {
        key: "Enter",
        ctrlOrMeta: true,
        handler: () => {
          void handleConfirm()
        }
      }
    ],
    { enabled: open }
  )

  const tabCount = instance?.tabs.length ?? 0
  const groupCount = instance ? getSavedGroupCount(instance) : 0
  const tabsText = tPlural("instances.capsule.tabs", tabCount)
  const summary =
    groupCount > 0
      ? `${tabsText} · ${tPlural("instances.capsule.groups", groupCount)}`
      : tabsText

  return (
    <Modal className="max-w-[430px]" onClose={onClose} open={open}>
      <ModalHeader
        closeAriaLabel={t("common.modal.close")}
        closeTitle={t("common.modal.closeWithKeys")}
        description={
          instance
            ? t("instances.openDialog.description", { summary })
            : t("instances.openDialog.descriptionFallback")
        }
        icon={<FolderPlus className="h-4 w-4" />}
        onClose={onClose}
        title={
          instance
            ? t("instances.openDialog.title", { name: instance.name })
            : t("instances.openDialog.titleFallback")
        }
      />

      <div className="grid grid-cols-2 gap-2 p-4 text-xs">
        {OPEN_MODE_OPTIONS.map((option) => {
          const Icon = option.icon
          const disabled = option.id === "group" && !canUseTabGroups
          const isSelected = selectedMode === option.id

          return (
            <button
              aria-pressed={isSelected}
              className={cn(
                "flex flex-col items-start gap-1 rounded-md border p-2.5 text-left transition",
                disabled
                  ? "cursor-not-allowed border-heta-border bg-heta-surface-subtle/50 opacity-50"
                  : isSelected
                    ? "cursor-pointer border-teal-500 bg-heta-primary-soft text-heta-text"
                    : "cursor-pointer border-heta-border bg-heta-surface text-heta-text-secondary hover:bg-heta-surface-subtle/60 hover:text-heta-text"
              )}
              disabled={disabled}
              key={option.id}
              onClick={() => {
                if (!disabled) {
                  setSelectedMode(option.id)
                }
              }}
              title={
                disabled
                  ? t("instances.openDialog.tabGroupsUnsupported")
                  : undefined
              }
              type="button">
              <div className="flex w-full items-center gap-1.5">
                <Icon
                  className={cn(
                    "h-3.5 w-3.5 shrink-0",
                    isSelected ? "text-heta-accent" : "text-heta-muted"
                  )}
                />
                <span className="font-semibold text-heta-text">
                  {t(option.labelKey)}
                </span>
              </div>
              <p className="text-[10.5px] leading-snug text-heta-muted">
                {option.id === "group" && groupCount > 0
                  ? tPlural("instances.openDialog.flattenGroups", groupCount)
                  : t(option.descriptionKey)}
              </p>
            </button>
          )
        })}
      </div>

      <ModalFooter>
        <Button disabled={busy} onClick={onClose} size="sm" variant="ghost">
          {t("common.actions.cancel")}
        </Button>
        <Button
          disabled={busy || !instance || tabCount === 0}
          onClick={() => {
            void handleConfirm()
          }}
          size="sm">
          {busy
            ? t("common.states.opening")
            : t("instances.openDialog.confirm")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
