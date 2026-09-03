import {
  ArrowDownToLine,
  ArrowUpFromLine,
  Clock,
  CloudUpload,
  Edit2,
  Eraser,
  Eye,
  FolderOpen,
  HelpCircle,
  LayoutGrid,
  Link2,
  Link2Off,
  ListOrdered,
  MoreVertical,
  Plus,
  Save,
  Trash2
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import {
  formatDateTime,
  getLinkedContextMenuInstanceId,
  saveLinkedContextMenuInstanceId,
  updateContextMenus,
  type InstanceRecord
} from "../../core"
import {
  Alert,
  Badge,
  Button,
  Card,
  EmptyState,
  OutputPreviewModal,
  useConfirm,
  useDialog,
  useToast
} from "../../ui"
import {
  INSTANCE_ICON_MAP,
  InstanceFormDialog,
  type InstanceFormData
} from "./components/InstanceFormDialog"
import { InstanceInfoDialog } from "./components/InstanceInfoDialog"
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

    setBusy(true)
    try {
      const result = await openInstanceTabs(instance.id, append)
      if (result.success) {
        toast.success(result.message)
        await refresh()
      } else {
        toast.error(result.message)
      }
    } finally {
      setBusy(false)
    }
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
      // Edit mode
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
      // Create mode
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

  const handleAddTab = async (instanceId: string) => {
    setBusy(true)
    try {
      const result = await addActiveTabToInstance(instanceId, false)
      if (result.success) {
        toast.success(result.message)
        await refresh()
        await updateContextMenus()
      } else {
        toast.error(result.message)
      }
    } finally {
      setBusy(false)
    }
  }

  const handlePushTab = async (instanceId: string) => {
    setBusy(true)
    try {
      const result = await addActiveTabToInstance(instanceId, true)
      if (result.success) {
        toast.success(result.message)
        await refresh()
        await updateContextMenus()
      } else {
        toast.error(result.message)
      }
    } finally {
      setBusy(false)
    }
  }

  const handlePopTab = async (instanceId: string) => {
    setBusy(true)
    try {
      const result = await popTabFromInstance(instanceId)
      if (result.success) {
        toast.success(result.message)
        await refresh()
        await updateContextMenus()
      } else {
        toast.error(result.message)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="flex h-full flex-col p-3 space-y-2.5">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-slate-800 shrink-0">
            Instance Manager
          </h2>

          {/* Capsule Badge */}
          <div className="inline-flex items-center overflow-hidden rounded-full border border-slate-200 bg-slate-50 text-[11px] font-mono shadow-2xs">
            <span className="bg-teal-100/90 px-2 py-0.5 font-bold text-teal-800">
              {instances.length}{" "}
              {instances.length === 1 ? "instance" : "instances"}
            </span>
          </div>
        </div>

        {/* Top-right action icons */}
        <div className="flex items-center gap-1.5 ml-auto">
          {/* Info Dialog Button */}
          <Button
            className="h-8 w-8 p-0 text-sky-600 bg-sky-50 hover:bg-sky-100 hover:text-sky-700"
            onClick={infoDialog.onOpen}
            size="sm"
            title="About Instance feature"
            type="button"
            variant="secondary">
            <HelpCircle className="h-4 w-4" />
          </Button>

          {/* Create Button */}
          <Button
            className="h-8 px-2.5 gap-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold shadow-xs"
            onClick={handleOpenCreate}
            size="sm"
            type="button">
            <Plus className="h-3.5 w-3.5" />
            <span>Create</span>
          </Button>
        </div>
      </div>

      {/* Main Expandable Instances List (Takes full available height) */}
      <div className="flex-1 min-h-0 overflow-y-auto rounded-xl border border-[var(--heta-border)] bg-white/80 p-1.5 space-y-1.5">
        {instances.map((instance) => {
          const IconComponent = INSTANCE_ICON_MAP[instance.icon] || LayoutGrid
          const isRecentlySaved = mostRecentSaved?.id === instance.id
          const isRecentlyOpened = mostRecentOpened?.id === instance.id
          const isLinked = linkedInstanceId === instance.id
          const isMenuOpen = menuOpenId === instance.id

          // Prepare tabs preview tooltip
          const tabsTooltip =
            instance.tabs.length > 0
              ? `Tabs (${instance.tabs.length}):\n` +
                instance.tabs
                  .slice(0, 15)
                  .map((t, idx) => `${idx + 1}. ${t.title || t.url}`)
                  .join("\n") +
                (instance.tabs.length > 15
                  ? `\n... and ${instance.tabs.length - 15} more`
                  : "")
              : "No tabs saved in this instance"

          return (
            <div
              className="group relative rounded-lg border border-slate-200/80 bg-white px-2.5 py-2 shadow-2xs transition hover:border-teal-200 hover:shadow-xs"
              key={instance.id}
              style={{
                borderLeftWidth: "4px",
                borderLeftColor: instance.color || "#0f766e"
              }}>
              <div className="flex items-center justify-between gap-2">
                {/* Left info: Icon + Name + Badges + Modified Time */}
                <div className="flex min-w-0 items-center gap-2">
                  <div
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-white shadow-2xs"
                    style={{ backgroundColor: instance.color }}>
                    <IconComponent className="h-4 w-4" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate font-bold text-slate-800 text-xs leading-tight">
                        {instance.name}
                      </span>

                      {/* Tabs Badge with Click to Show URLs and Hover Tooltip */}
                      <Badge
                        className="cursor-pointer bg-slate-100 font-mono text-[9.5px] text-slate-600 hover:bg-teal-100 hover:text-teal-800 transition px-1.5 py-0 h-4"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleShowUrls(instance)
                        }}
                        title={`Click to view URLs\n\n${tabsTooltip}`}>
                        {instance.tabs.length} tabs
                      </Badge>

                      {/* Linked Context Menu Badge */}
                      {isLinked && (
                        <span
                          className="flex items-center text-teal-600 bg-teal-50 px-1 py-0 rounded text-[9px] font-semibold gap-0.5"
                          title="Linked to browser right-click context menu">
                          <Link2 className="h-3.5 w-3.5" />
                        </span>
                      )}

                      {isRecentlySaved && (
                        <span
                          className="flex items-center text-emerald-600"
                          title="Most recently saved">
                          <CloudUpload className="h-3.5 w-3.5" />
                        </span>
                      )}
                      {isRecentlyOpened && (
                        <span
                          className="flex items-center text-cyan-600"
                          title="Most recently opened">
                          <Clock className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>

                    <p className="truncate text-[10px] text-slate-400 leading-tight mt-0.5">
                      Modified:{" "}
                      {formatDateTime(
                        instance.modifiedAt || instance.lastSavedAt
                      )}
                    </p>
                  </div>
                </div>

                {/* Right Action Toolbar */}
                <div className="flex items-center gap-2 shrink-0">
                  {/* Tab Operations Capsule Toolbar (Add, Push, Pop) - Appears on Hover */}
                  <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50/80 p-1 shadow-2xs opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                    {/* Add tab (Add active tab, keep browser tab open) */}
                    <button
                      className="flex h-6.5 w-6.5 items-center justify-center rounded-md text-slate-600 transition hover:bg-white hover:text-teal-700 hover:shadow-2xs disabled:opacity-40 cursor-pointer"
                      disabled={busy}
                      onClick={() => void handleAddTab(instance.id)}
                      title="Add active tab (keep tab open)"
                      type="button">
                      <Plus className="h-3.5 w-3.5 text-teal-600" />
                    </button>

                    <div className="h-3.5 w-[1px] bg-slate-200 mx-0.5" />

                    {/* Push tab (Add active tab & close browser tab) */}
                    <button
                      className="flex h-6.5 w-6.5 items-center justify-center rounded-md text-slate-600 transition hover:bg-white hover:text-amber-700 hover:shadow-2xs disabled:opacity-40 cursor-pointer"
                      disabled={busy}
                      onClick={() => void handlePushTab(instance.id)}
                      title="Push active tab (add & close browser tab)"
                      type="button">
                      <ArrowDownToLine className="h-3.5 w-3.5 text-amber-600" />
                    </button>

                    <div className="h-3.5 w-[1px] bg-slate-200 mx-0.5" />

                    {/* Pop tab (Open top tab & remove from instance) */}
                    <button
                      className="flex h-6.5 w-6.5 items-center justify-center rounded-md text-slate-600 transition hover:bg-white hover:text-indigo-700 hover:shadow-2xs disabled:opacity-40 cursor-pointer"
                      disabled={busy || instance.tabs.length === 0}
                      onClick={() => void handlePopTab(instance.id)}
                      title="Pop tab (open top tab & remove from instance)"
                      type="button">
                      <ArrowUpFromLine className="h-3.5 w-3.5 text-indigo-600" />
                    </button>
                  </div>

                  {/* Save current window tabs button */}
                  <button
                    className="flex h-7.5 w-7.5 items-center justify-center rounded-lg text-slate-600 bg-slate-50 border border-slate-200 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 cursor-pointer"
                    disabled={busy}
                    onClick={() => {
                      setBusy(true)
                      void saveCurrentTabsToInstance(instance.id)
                        .then((result) => {
                          if (result.success) {
                            toast.success(result.message)
                            return refresh()
                          }
                          toast.error(result.message)
                        })
                        .finally(() => setBusy(false))
                    }}
                    title="Save all current window tabs to this instance"
                    type="button">
                    <Save className="h-4 w-4 text-slate-600" />
                  </button>

                  {/* Open tabs button */}
                  <button
                    className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-teal-50 text-teal-700 border border-teal-200 transition hover:bg-teal-100 hover:text-teal-800 disabled:opacity-50 cursor-pointer"
                    disabled={busy}
                    onClick={() => {
                      void handleOpenAllTabs(instance)
                    }}
                    title="Open all tabs from this instance"
                    type="button">
                    <FolderOpen className="h-4 w-4 text-teal-600" />
                  </button>

                  {/* More Options Dropdown Trigger */}
                  <div className="relative">
                    <button
                      className="flex h-7.5 w-7.5 items-center justify-center rounded-lg text-slate-400 border border-transparent transition hover:border-slate-200 hover:bg-slate-50 hover:text-slate-700 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation()
                        setMenuOpenId(isMenuOpen ? null : instance.id)
                      }}
                      title="More options"
                      type="button">
                      <MoreVertical className="h-4 w-4" />
                    </button>

                    {/* Compact Dropdown Menu */}
                    {isMenuOpen ? (
                      <div
                        className="absolute right-0 top-full mt-1 z-30 w-40 rounded-lg border border-slate-200 bg-white py-1 shadow-lg animate-in fade-in zoom-in-95 duration-100"
                        onClick={(e) => e.stopPropagation()}>
                        {/* Show URLs */}
                        <button
                          className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                          onClick={() => handleShowUrls(instance)}
                          type="button">
                          <Eye className="h-3.5 w-3.5 text-teal-600" />
                          <span>Show</span>
                        </button>

                        {/* Open in Batch */}
                        <button
                          className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                          onClick={() => void handleOpenInBatch(instance)}
                          type="button">
                          <ListOrdered className="h-3.5 w-3.5 text-teal-600" />
                          <span>Open in Batch</span>
                        </button>

                        <div className="my-1 border-t border-slate-100" />

                        {/* Link / Unlink Context Menu */}
                        <button
                          className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                          onClick={() =>
                            void handleToggleLinkContextMenu(instance)
                          }
                          type="button">
                          {isLinked ? (
                            <>
                              <Link2Off className="h-3.5 w-3.5 text-amber-600" />
                              <span>Unlink Menu</span>
                            </>
                          ) : (
                            <>
                              <Link2 className="h-3.5 w-3.5 text-teal-600" />
                              <span>Link Context Menu</span>
                            </>
                          )}
                        </button>

                        <button
                          className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50 cursor-pointer"
                          onClick={() => handleOpenEdit(instance)}
                          type="button">
                          <Edit2 className="h-3.5 w-3.5 text-slate-500" />
                          <span>Edit</span>
                        </button>

                        <div className="my-1 border-t border-slate-100" />

                        {/* Empty instance tabs */}
                        <button
                          className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-amber-700 transition hover:bg-amber-50 cursor-pointer"
                          onClick={() => void handleEmptyInstance(instance)}
                          type="button">
                          <Eraser className="h-3.5 w-3.5 text-amber-600" />
                          <span>Empty</span>
                        </button>

                        {/* Delete instance */}
                        <button
                          className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-rose-600 transition hover:bg-rose-50 cursor-pointer"
                          onClick={() => void handleDelete(instance)}
                          type="button">
                          <Trash2 className="h-3.5 w-3.5 text-rose-500" />
                          <span>Delete</span>
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          )
        })}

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

      {/* Info Dialog */}
      <InstanceInfoDialog onClose={infoDialog.onClose} open={infoDialog.open} />

      {/* Unified Instance Form Dialog (Create / Edit) */}
      <InstanceFormDialog
        instance={selectedInstance}
        onClose={() => {
          formDialog.onClose()
          setSelectedInstance(null)
        }}
        onSubmit={handleFormSubmit}
        open={formDialog.open}
      />

      {/* Instance Tabs Output Preview Modal */}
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
    </Card>
  )
}
