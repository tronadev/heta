import {
  Clock,
  CloudUpload,
  Edit2,
  FolderOpen,
  HelpCircle,
  LayoutGrid,
  MoreVertical,
  Plus,
  Save,
  Trash2
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import {
  formatDateTime,
  getInstanceAppendMode,
  saveInstanceAppendMode,
  type InstanceRecord
} from "../../core"
import {
  Badge,
  Button,
  Card,
  Checkbox,
  EmptyState,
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
  createNewInstance,
  getMostRecentlyOpened,
  getMostRecentlySaved,
  initializeInstanceSystem,
  loadInstances,
  openInstanceTabs,
  removeInstanceRecord,
  saveCurrentTabsToInstance,
  saveInstanceRecord
} from "./instanceService"

export const InstancesFeature = () => {
  const [instances, setInstances] = useState<InstanceRecord[]>([])
  const [appendMode, setAppendMode] = useState(false)
  const [busy, setBusy] = useState(false)
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [selectedInstance, setSelectedInstance] =
    useState<InstanceRecord | null>(null)

  const toast = useToast()
  const formDialog = useDialog()
  const infoDialog = useDialog()

  const refresh = async () => {
    const all = await loadInstances()
    setInstances(all)
  }

  useEffect(() => {
    const bootstrap = async () => {
      await initializeInstanceSystem()
      await refresh()
      const savedAppend = await getInstanceAppendMode()
      setAppendMode(savedAppend)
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

  const handleOpenCreate = () => {
    setSelectedInstance(null)
    formDialog.onOpen()
  }

  const handleOpenEdit = (instance: InstanceRecord) => {
    setSelectedInstance(instance)
    setMenuOpenId(null)
    formDialog.onOpen()
  }

  const handleFormSubmit = async (data: InstanceFormData) => {
    if (data.id) {
      // Edit mode
      const target = instances.find((i) => i.id === data.id)
      if (!target) return

      const updated: InstanceRecord = {
        ...target,
        name: data.name,
        color: data.color,
        icon: data.icon,
        modifiedAt: new Date().toISOString()
      }

      await saveInstanceRecord(updated)
      toast.success(`Updated instance "${data.name}".`)
    } else {
      // Create mode
      await createNewInstance(
        { name: data.name, color: data.color, icon: data.icon },
        Boolean(data.withCurrentTabs)
      )
      toast.success(`Created instance "${data.name}".`)
    }
    await refresh()
  }

  const handleDelete = async (instance: InstanceRecord) => {
    setMenuOpenId(null)
    setBusy(true)
    try {
      await removeInstanceRecord(instance.id)
      toast.info(`Deleted instance "${instance.name}".`)
      await refresh()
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

        {/* Top-right action buttons */}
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

      {/* Global Append setting row */}
      <div className="flex items-center justify-between rounded-lg border border-slate-200/80 bg-slate-50/70 px-2.5 py-1.5 text-xs">
        <Checkbox
          checked={appendMode}
          label="Append tabs when opening instance"
          onChange={(event) => {
            const checked = event.target.checked
            setAppendMode(checked)
            void saveInstanceAppendMode(checked)
          }}
        />
      </div>

      {/* Main Expandable Instance List */}
      <div className="flex-1 min-h-0 overflow-y-auto rounded-xl border border-[var(--heta-border)] bg-white/80 p-1.5 space-y-1.5">
        {instances.map((instance) => {
          const IconComponent = INSTANCE_ICON_MAP[instance.icon] ?? LayoutGrid
          const isRecentlySaved = mostRecentSaved?.id === instance.id
          const isRecentlyOpened = mostRecentOpened?.id === instance.id
          const isMenuOpen = menuOpenId === instance.id

          return (
            <div
              className="relative rounded-lg border border-slate-200/80 bg-white px-2.5 py-2 shadow-2xs transition hover:border-teal-200 hover:shadow-xs"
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
                      <Badge className="bg-slate-100 font-mono text-[9.5px] text-slate-600 px-1 py-0 h-4">
                        {instance.tabs.length} tabs
                      </Badge>
                      {isRecentlySaved ? (
                        <span
                          className="flex items-center text-emerald-600"
                          title="Most recently saved">
                          <CloudUpload className="h-3.5 w-3.5" />
                        </span>
                      ) : null}
                      {isRecentlyOpened ? (
                        <span
                          className="flex items-center text-cyan-600"
                          title="Most recently opened">
                          <Clock className="h-3.5 w-3.5" />
                        </span>
                      ) : null}
                    </div>

                    <p className="truncate text-[10px] text-slate-400 leading-tight mt-0.5">
                      Modified:{" "}
                      {formatDateTime(
                        instance.modifiedAt || instance.lastSavedAt
                      )}
                    </p>
                  </div>
                </div>

                {/* Right Action Toolbar: Sized up icon action buttons (h-7.5 w-7.5) */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Save Tabs button */}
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
                    title="Save current tabs to this instance"
                    type="button">
                    <Save className="h-4 w-4 text-slate-600" />
                  </button>

                  {/* Open tabs button */}
                  <button
                    className="flex h-7.5 w-7.5 items-center justify-center rounded-lg bg-teal-50 text-teal-700 border border-teal-200 transition hover:bg-teal-100 hover:text-teal-800 disabled:opacity-50 cursor-pointer"
                    disabled={busy}
                    onClick={() => {
                      setBusy(true)
                      void openInstanceTabs(instance.id, appendMode)
                        .then((result) => {
                          if (result.success) {
                            toast.success(result.message)
                            return refresh()
                          }
                          toast.error(result.message)
                        })
                        .finally(() => setBusy(false))
                    }}
                    title="Open tabs from this instance"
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
                        className="absolute right-0 top-full mt-1 z-30 w-28 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
                        onClick={(e) => e.stopPropagation()}>
                        <button
                          className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50"
                          onClick={() => handleOpenEdit(instance)}
                          type="button">
                          <Edit2 className="h-3 w-3 text-slate-500" />
                          <span>Edit</span>
                        </button>
                        <button
                          className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-rose-600 transition hover:bg-rose-50"
                          onClick={() => void handleDelete(instance)}
                          type="button">
                          <Trash2 className="h-3 w-3 text-rose-500" />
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
    </Card>
  )
}
