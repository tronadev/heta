import { Eye, LayoutGrid } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import {
  getLinkedContextMenuInstanceId,
  saveLinkedContextMenuInstanceId,
  updateContextMenus,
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
import {
  addActiveTabToInstance,
  createNewInstance,
  emptyInstanceTabs,
  getMostRecentlyOpened,
  getMostRecentlySaved,
  initializeInstanceSystem,
  loadInstances,
  openInstanceTabs,
  popTabFromInstance,
  removeInstanceRecord,
  saveCurrentTabsToInstance,
  saveInstanceRecord
} from "./instanceService"

interface InstancesFeatureProps {
  onOpenInBatch?: (urls: string[]) => void | Promise<void>
}

export const InstancesFeature = ({ onOpenInBatch }: InstancesFeatureProps) => {
  const [instances, setInstances] = useState<InstanceRecord[]>([])
  const [linkedInstanceId, setLinkedInstanceId] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [selectedInstance, setSelectedInstance] =
    useState<InstanceRecord | null>(null)
  const [previewInstance, setPreviewInstance] = useState<InstanceRecord | null>(
    null
  )

  const toast = useToast()
  const confirm = useConfirm()
  const infoDialog = useDialog()
  const formDialog = useDialog()
  const previewDialog = useDialog()

  const refresh = async () => {
    const all = await loadInstances()
    setInstances(all)
    const linked = await getLinkedContextMenuInstanceId()
    setLinkedInstanceId(linked)
  }

  useEffect(() => {
    const bootstrap = async () => {
      await initializeInstanceSystem()
      await refresh()
    }

    void bootstrap()
  }, [])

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

  const mostRecentSaved = useMemo(
    () => getMostRecentlySaved(instances),
    [instances]
  )
  const mostRecentOpened = useMemo(
    () => getMostRecentlyOpened(instances),
    [instances]
  )

  const runTabOperation = async (
    operation: () => Promise<{ success: boolean; message: string }>,
    syncMenus = true
  ) => {
    setBusy(true)
    try {
      const result = await operation()
      if (result.success) {
        toast.success(result.message)
        await refresh()
        if (syncMenus) {
          await updateContextMenus()
        }
      } else {
        toast.error(result.message)
      }
    } finally {
      setBusy(false)
    }
  }

  const handleOpenAllTabs = async (instance: InstanceRecord) => {
    if (instance.tabs.length === 0) {
      toast.info(`Instance "${instance.name}" has no saved tabs.`)
      return
    }

    let append = true
    const ok = await confirm({
      title: `Open tabs from "${instance.name}"?`,
      description: `This will open ${instance.tabs.length} saved tab(s) in your browser window.`,
      checkbox: {
        label: "Append tabs instead of replacing current tabs",
        defaultChecked: true,
        onChange: (checked) => {
          append = checked
        }
      },
      confirmLabel: "Open Tabs",
      variant: "primary",
      defaultFocus: "confirm"
    })
    if (!ok) return

    await runTabOperation(() => openInstanceTabs(instance.id, append), false)
  }

  const handleToggleLinkContextMenu = async (instance: InstanceRecord) => {
    setMenuOpenId(null)
    const isCurrentlyLinked = linkedInstanceId === instance.id
    const newLinkedId = isCurrentlyLinked ? null : instance.id

    await saveLinkedContextMenuInstanceId(newLinkedId)
    setLinkedInstanceId(newLinkedId)
    await updateContextMenus()

    if (isCurrentlyLinked) {
      toast.info(`Unlinked "${instance.name}" from context menu.`)
    } else {
      toast.success(`Linked "${instance.name}" to browser context menu!`)
    }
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
        toast.success(`Updated instance "${formData.name}".`)
        await updateContextMenus()
      } else {
        toast.error("Failed to update instance.")
      }
    } else {
      await createNewInstance(
        {
          name: formData.name,
          color: formData.color,
          icon: formData.icon
        },
        formData.withCurrentTabs ?? true
      )
      toast.success(`Created instance "${formData.name}".`)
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

    setBusy(true)
    try {
      const deleted = await removeInstanceRecord(instance.id)
      if (deleted) {
        if (linkedInstanceId === instance.id) {
          await saveLinkedContextMenuInstanceId(null)
          setLinkedInstanceId(null)
          await updateContextMenus()
        }
        toast.info(`Deleted instance "${instance.name}".`)
        await refresh()
      } else {
        toast.error("Failed to delete instance.")
      }
    } finally {
      setBusy(false)
    }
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
      title: `Open in Batch Links?`,
      description: `Load all ${instance.tabs.length} URL(s) from "${instance.name}" into Batch Links and switch to the Batch tab?`,
      confirmLabel: "Open in Batch",
      defaultFocus: "confirm"
    })
    if (!ok) return

    if (onOpenInBatch) {
      const urls = instance.tabs.map((t) => t.url).filter(Boolean)
      await onOpenInBatch(urls)
      toast.success(`Loaded ${urls.length} URL(s) into Batch Links.`)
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

    setBusy(true)
    try {
      const res = await emptyInstanceTabs(instance.id)
      if (res.success) {
        toast.info(res.message)
        await refresh()
      } else {
        toast.error(res.message)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex h-full flex-col space-y-2">
      <InstancesHeader
        instanceCount={instances.length}
        onOpenCreate={handleOpenCreate}
        onOpenInfo={infoDialog.onOpen}
      />

      <div className="flex-1 min-h-0 overflow-y-auto rounded-xl border border-[var(--heta-border)] bg-white/80 p-1.5 space-y-1.5">
        {instances.map((instance) => (
          <InstanceCard
            busy={busy}
            instance={instance}
            isLinked={linkedInstanceId === instance.id}
            isMenuOpen={menuOpenId === instance.id}
            isRecentlyOpened={mostRecentOpened?.id === instance.id}
            isRecentlySaved={mostRecentSaved?.id === instance.id}
            key={instance.id}
            onAddTab={() =>
              void runTabOperation(() =>
                addActiveTabToInstance(instance.id, false)
              )
            }
            onDelete={() => void handleDelete(instance)}
            onEdit={() => handleOpenEdit(instance)}
            onEmpty={() => void handleEmptyInstance(instance)}
            onOpenAllTabs={() => void handleOpenAllTabs(instance)}
            onOpenInBatch={() => void handleOpenInBatch(instance)}
            onPopTab={() =>
              void runTabOperation(() => popTabFromInstance(instance.id))
            }
            onPushTab={() =>
              void runTabOperation(() =>
                addActiveTabToInstance(instance.id, true)
              )
            }
            onSaveCurrentTabs={() =>
              void runTabOperation(
                () => saveCurrentTabsToInstance(instance.id),
                false
              )
            }
            onShowUrls={() => handleShowUrls(instance)}
            onToggleLinkContextMenu={() =>
              void handleToggleLinkContextMenu(instance)
            }
            onToggleMenu={() =>
              setMenuOpenId(menuOpenId === instance.id ? null : instance.id)
            }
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
