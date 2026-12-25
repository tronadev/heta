import { Eye, LayoutGrid } from "lucide-react"
import { useEffect, useState } from "react"

import {
  addActiveTabToInstance,
  createNewInstance,
  deleteInstance,
  emptyInstanceTabs,
  getSavedGroupCount,
  popTabFromInstance,
  requestOpenInstanceTabs,
  resolveLocalizedMessage,
  saveCurrentTabsToInstance,
  saveInstanceRecord,
  syncContextMenuForInstance,
  toggleLinkedContextMenuInstance,
  type InstanceOpenMode,
  type InstanceOperationResult,
  type InstanceRecord
} from "../../core"
import { useTranslation } from "../../core/i18n/react"
import {
  Alert,
  EmptyState,
  OutputPreviewModal,
  useConfirm,
  useDialog,
  useToast
} from "../../ui"
import { InstanceCard } from "./components/InstanceCard"
import {
  InstanceFormDialog,
  type InstanceFormData
} from "./components/InstanceFormDialog"
import { InstanceInfoDialog } from "./components/InstanceInfoDialog"
import { InstancesHeader } from "./components/InstancesHeader"
import { OpenInstanceDialog } from "./components/OpenInstanceDialog"
import { useInstances } from "./hooks/useInstances"

interface InstancesFeatureProps {
  onOpenInBatch?: (urls: string[]) => void | Promise<void>
}

export const InstancesFeature = ({ onOpenInBatch }: InstancesFeatureProps) => {
  const {
    instances,
    linkedInstanceId,
    defaultOpenMode,
    tabGroupsPermitted,
    busy,
    mostRecentSaved,
    mostRecentOpened,
    refresh,
    updateDefaultOpenMode,
    requestTabGroupsAccess,
    runOperation
  } = useInstances()

  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [selectedInstance, setSelectedInstance] =
    useState<InstanceRecord | null>(null)
  const [openTarget, setOpenTarget] = useState<InstanceRecord | null>(null)
  const [previewInstance, setPreviewInstance] = useState<InstanceRecord | null>(
    null
  )

  const { t } = useTranslation()
  const toast = useToast()
  const confirm = useConfirm()
  const infoDialog = useDialog()
  const formDialog = useDialog()
  const openDialog = useDialog()
  const previewDialog = useDialog()

  // Close dropdown menu when clicking outside
  useEffect(() => {
    const handleDocumentClick = () => {
      if (menuOpenId) setMenuOpenId(null)
    }
    document.addEventListener("click", handleDocumentClick)
    return () => {
      document.removeEventListener("click", handleDocumentClick)
    }
  }, [menuOpenId])

  const executeWithToast = async <T = undefined>(
    operation: () => Promise<InstanceOperationResult<T>>,
    silentSuccess = false
  ) => {
    const result = await runOperation(operation)
    if (result.success) {
      if (!silentSuccess) {
        toast.success(resolveLocalizedMessage(result, t))
      }
    } else {
      toast.error(resolveLocalizedMessage(result, t))
    }
    return result
  }

  const handleRequestOpen = (instance: InstanceRecord) => {
    if (instance.tabs.length === 0) {
      toast.info(t("instances.toasts.noSavedTabs", { name: instance.name }))
      return
    }
    setOpenTarget(instance)
    openDialog.onOpen()
  }

  const handleConfirmOpen = async (mode: InstanceOpenMode) => {
    if (!openTarget) return
    const needsGroupPermission =
      mode === "group" || getSavedGroupCount(openTarget) > 0
    if (needsGroupPermission && !tabGroupsPermitted) {
      await requestTabGroupsAccess()
    }
    await updateDefaultOpenMode(mode)
    openDialog.onClose()
    const targetId = openTarget.id
    setOpenTarget(null)
    await executeWithToast(
      () => requestOpenInstanceTabs(targetId, mode),
      true
    )
  }

  const handleSaveCurrentTabs = async (instance: InstanceRecord) => {
    if (!tabGroupsPermitted) {
      await requestTabGroupsAccess()
    }

    if (instance.tabs.length > 0) {
      const ok = await confirm({
        title: t("instances.confirm.overwriteTitle", { name: instance.name }),
        description: t("instances.confirm.overwriteDescription", {
          count: instance.tabs.length,
          name: instance.name
        }),
        confirmLabel: t("instances.confirm.overwriteConfirm"),
        variant: "primary",
        defaultFocus: "confirm"
      })
      if (!ok) return
    }

    await executeWithToast(() => saveCurrentTabsToInstance(instance.id))
  }

  const handleToggleLinkContextMenu = async (instance: InstanceRecord) => {
    setMenuOpenId(null)
    await executeWithToast(
      () => toggleLinkedContextMenuInstance(instance.id, instance.name),
      true
    )
  }

  const handleOpenCreate = () => {
    setSelectedInstance(null)
    formDialog.onOpen()
  }

  const handleOpenEdit = (instance: InstanceRecord) => {
    setSelectedInstance(instance)
    setMenuOpenId(null)
    formDialog.onOpen()
  }

  const handleFormSubmit = async (formData: InstanceFormData) => {
    if (formData.id) {
      const target = instances.find((item) => item.id === formData.id)
      if (!target) return

      const updated: InstanceRecord = {
        ...target,
        name: formData.name,
        color: formData.color,
        icon: formData.icon,
        modifiedAt: new Date().toISOString()
      }

      const saved = await saveInstanceRecord(updated)
      if (saved) {
        await syncContextMenuForInstance(formData.id)
      } else {
        toast.error(t("instances.toasts.updateFailed"))
      }
    } else {
      const withCurrentTabs = formData.withCurrentTabs ?? true
      if (withCurrentTabs && !tabGroupsPermitted) {
        await requestTabGroupsAccess()
      }

      const res = await createNewInstance(
        {
          name: formData.name,
          color: formData.color,
          icon: formData.icon
        },
        withCurrentTabs
      )
      if (!res.success) {
        toast.error(resolveLocalizedMessage(res, t))
      }
    }
    await refresh()
  }

  const handleDelete = async (instance: InstanceRecord) => {
    setMenuOpenId(null)

    const ok = await confirm({
      title: t("instances.confirm.deleteTitle", { name: instance.name }),
      description: t("instances.confirm.deleteDescription", {
        count: instance.tabs.length
      }),
      body:
        instance.tabs.length > 0 ? (
          <Alert tone="error">
            {t("instances.confirm.deleteWarning", {
              count: instance.tabs.length
            })}
          </Alert>
        ) : undefined,
      confirmLabel: t("instances.confirm.deleteConfirm"),
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    await executeWithToast(() => deleteInstance(instance.id), true)
  }

  const handleShowUrls = (instance: InstanceRecord) => {
    setMenuOpenId(null)
    setPreviewInstance(instance)
    previewDialog.onOpen()
  }

  const handleOpenInBatch = async (instance: InstanceRecord) => {
    setMenuOpenId(null)
    if (instance.tabs.length === 0) {
      toast.info(t("instances.toasts.noTabsForBatch", { name: instance.name }))
      return
    }

    const ok = await confirm({
      title: t("instances.confirm.openInBatchTitle"),
      description: t("instances.confirm.openInBatchDescription", {
        count: instance.tabs.length,
        name: instance.name
      }),
      confirmLabel: t("instances.confirm.openInBatchConfirm"),
      defaultFocus: "confirm"
    })
    if (!ok) return

    if (onOpenInBatch) {
      const urls = instance.tabs.map((t) => t.url).filter(Boolean)
      await onOpenInBatch(urls)
    }
  }

  const handleEmptyInstance = async (instance: InstanceRecord) => {
    setMenuOpenId(null)
    if (instance.tabs.length === 0) {
      toast.info(t("instances.toasts.alreadyEmpty", { name: instance.name }))
      return
    }

    const ok = await confirm({
      title: t("instances.confirm.emptyTitle", { name: instance.name }),
      description: t("instances.confirm.emptyDescription", {
        count: instance.tabs.length
      }),
      confirmLabel: t("instances.confirm.emptyConfirm"),
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    await executeWithToast(() => emptyInstanceTabs(instance.id), true)
  }

  return (
    <div className="flex h-full flex-col space-y-2">
      <InstancesHeader
        instanceCount={instances.length}
        onOpenCreate={handleOpenCreate}
        onOpenInfo={infoDialog.onOpen}
      />

      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pt-0.5">
        {instances.map((instance, index) => (
          <InstanceCard
            actions={{
              onToggleMenu: () =>
                setMenuOpenId(menuOpenId === instance.id ? null : instance.id),
              onShowUrls: () => handleShowUrls(instance),
              onAddTab: () =>
                void executeWithToast(() =>
                  addActiveTabToInstance(instance.id, false)
                ),
              onPushTab: () =>
                void executeWithToast(() =>
                  addActiveTabToInstance(instance.id, true)
                ),
              onPopTab: () =>
                void executeWithToast(() => popTabFromInstance(instance.id)),
              onSaveCurrentTabs: () => void handleSaveCurrentTabs(instance),
              onOpenAllTabs: () => handleRequestOpen(instance),
              onOpenInBatch: () => void handleOpenInBatch(instance),
              onToggleLinkContextMenu: () =>
                void handleToggleLinkContextMenu(instance),
              onEdit: () => handleOpenEdit(instance),
              onEmpty: () => void handleEmptyInstance(instance),
              onDelete: () => void handleDelete(instance)
            }}
            instance={instance}
            key={instance.id}
            status={{
              busy,
              isLinked: linkedInstanceId === instance.id,
              isMenuOpen: menuOpenId === instance.id,
              isRecentlyOpened: mostRecentOpened?.id === instance.id,
              isRecentlySaved: mostRecentSaved?.id === instance.id,
              openUpward: instances.length >= 4 && index >= instances.length - 1
            }}
          />
        ))}

        {instances.length === 0 ? (
          <EmptyState
            className="py-12"
            description={
              <span>
                {t("instances.empty.descriptionPrefix")}
                <strong>{t("instances.empty.descriptionHighlight")}</strong>
                {t("instances.empty.descriptionSuffix")}
              </span>
            }
            icon={<LayoutGrid className="h-5 w-5" />}
            title={t("instances.empty.title")}
          />
        ) : null}
      </div>

      <InstanceInfoDialog onClose={infoDialog.onClose} open={infoDialog.open} />

      <InstanceFormDialog
        instance={selectedInstance}
        onClose={() => {
          formDialog.onClose()
          setSelectedInstance(null)
        }}
        onSubmit={handleFormSubmit}
        open={formDialog.open}
      />

      <OpenInstanceDialog
        busy={busy}
        defaultMode={defaultOpenMode}
        instance={openTarget}
        onClose={() => {
          openDialog.onClose()
          setOpenTarget(null)
        }}
        onConfirm={handleConfirmOpen}
        open={openDialog.open}
        tabGroupsPermitted={tabGroupsPermitted}
      />

      <OutputPreviewModal
        closeLabel={t("common.actions.close")}
        copiedLabel={t("common.actions.copied")}
        copyAllLabel={t("common.actions.copyAll")}
        countLabel={t("instances.preview.countLabel")}
        description={t("instances.preview.description", {
          name:
            previewInstance?.name || t("instances.preview.instanceFallback")
        })}
        downloadLabel={t("common.actions.download")}
        emptyMessage={t("common.preview.noItems")}
        exportPrefix="instance"
        icon={Eye}
        onClose={() => {
          previewDialog.onClose()
          setPreviewInstance(null)
        }}
        open={previewDialog.open}
        rows={
          previewInstance
            ? previewInstance.tabs.map((tab) => tab.url).filter(Boolean)
            : []
        }
        title={t("instances.preview.title", {
          name: previewInstance?.name || t("instances.preview.titleFallback")
        })}
      />
    </div>
  )
}
