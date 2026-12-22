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
  saveCurrentTabsToInstance,
  saveInstanceRecord,
  syncContextMenuForInstance,
  toggleLinkedContextMenuInstance,
  type InstanceOpenMode,
  type InstanceOperationResult,
  type InstanceRecord
} from "../../core"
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
        toast.success(result.message)
      }
    } else {
      toast.error(result.message)
    }
    return result
  }

  const handleRequestOpen = (instance: InstanceRecord) => {
    if (instance.tabs.length === 0) {
      toast.info(`Instance "${instance.name}" has no saved tabs.`)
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
        title: `Overwrite "${instance.name}"?`,
        description: `This will replace all ${instance.tabs.length} saved tab(s) in "${instance.name}" with the current window's tabs and Tab Groups.`,
        confirmLabel: "Save & Overwrite",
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
        toast.error("Failed to update instance.")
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
        toast.error(res.message)
      }
    }
    await refresh()
  }

  const handleDelete = async (instance: InstanceRecord) => {
    setMenuOpenId(null)

    const ok = await confirm({
      title: `Delete instance "${instance.name}"?`,
      description: `This will permanently delete this instance and all ${instance.tabs.length} saved tab(s) inside it.`,
      body:
        instance.tabs.length > 0 ? (
          <Alert tone="error">
            All {instance.tabs.length} saved tabs in this workspace instance
            will be permanently removed.
          </Alert>
        ) : undefined,
      confirmLabel: "Delete Instance",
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
      toast.info(`"${instance.name}" has no tabs to open in Batch.`)
      return
    }

    const ok = await confirm({
      title: "Open in Batch Links?",
      description: `Load all ${instance.tabs.length} URL(s) from "${instance.name}" into Batch Links and switch to the Batch tab?`,
      confirmLabel: "Open in Batch",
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
      toast.info(`"${instance.name}" is already empty.`)
      return
    }

    const ok = await confirm({
      title: `Empty tabs in "${instance.name}"?`,
      description: `This will clear all ${instance.tabs.length} saved tab(s) from this instance. The instance itself will not be deleted.`,
      confirmLabel: "Empty Instance",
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
                Click <strong>+ Create</strong> to snapshot your current
                workspace.
              </span>
            }
            icon={<LayoutGrid className="h-5 w-5" />}
            title="No saved instances yet"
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
        countLabel="tabs"
        description={`Saved tabs inside "${previewInstance?.name || "Instance"}"`}
        exportPrefix="instance"
        icon={Eye}
        onClose={() => {
          previewDialog.onClose()
          setPreviewInstance(null)
        }}
        open={previewDialog.open}
        rows={
          previewInstance
            ? previewInstance.tabs.map((t) => t.url).filter(Boolean)
            : []
        }
        title={`Instance: ${previewInstance?.name || "Tabs"}`}
      />
    </div>
  )
}
