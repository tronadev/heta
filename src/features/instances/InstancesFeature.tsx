import {
  Clock,
  CloudUpload,
  FolderOpen,
  HelpCircle,
  LayoutGrid,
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
import { Badge, Button, Card, Checkbox, useDialog, useToast } from "../../ui"
import {
  CreateInstanceDialog,
  INSTANCE_ICON_MAP
} from "./components/CreateInstanceDialog"
import { InstanceInfoDialog } from "./components/InstanceInfoDialog"
import {
  createNewInstance,
  getMostRecentlyOpened,
  getMostRecentlySaved,
  initializeInstanceSystem,
  loadInstances,
  openInstanceTabs,
  removeInstanceRecord,
  saveCurrentTabsToInstance
} from "./instanceService"

export const InstancesFeature = () => {
  const [instances, setInstances] = useState<InstanceRecord[]>([])
  const [appendMode, setAppendMode] = useState(false)
  const [busy, setBusy] = useState(false)
  const toast = useToast()
  const createDialog = useDialog()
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

  const mostRecentSaved = useMemo(
    () => getMostRecentlySaved(instances),
    [instances]
  )
  const mostRecentOpened = useMemo(
    () => getMostRecentlyOpened(instances),
    [instances]
  )

  const handleCreateInstance = async (
    data: { name: string; color: string; icon: string },
    withCurrentTabs: boolean
  ) => {
    await createNewInstance(data, withCurrentTabs)
    toast.success(`Created instance "${data.name}".`)
    await refresh()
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
            onClick={createDialog.onOpen}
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

      {/* Main Expandable Instance List (Takes full available height) */}
      <div className="flex-1 min-h-0 overflow-y-auto rounded-xl border border-[var(--heta-border)] bg-white/80 p-1.5 space-y-1.5">
        {instances.map((instance) => {
          const IconComponent = INSTANCE_ICON_MAP[instance.icon] ?? LayoutGrid
          const isRecentlySaved = mostRecentSaved?.id === instance.id
          const isRecentlyOpened = mostRecentOpened?.id === instance.id

          return (
            <div
              className="rounded-lg border border-slate-200/80 bg-white p-2 shadow-2xs transition hover:border-teal-200 hover:shadow-xs"
              key={instance.id}
              style={{
                borderLeftWidth: "4px",
                borderLeftColor: instance.color || "#0f766e"
              }}>
              {/* Top row: Icon + Name + Badges */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <div
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white shadow-2xs"
                    style={{ backgroundColor: instance.color }}>
                    <IconComponent className="h-3.5 w-3.5" />
                  </div>
                  <p className="truncate font-bold text-slate-800 text-xs">
                    {instance.name}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <Badge className="bg-slate-100 font-mono text-[10px] text-slate-700">
                    {instance.tabs.length} tabs
                  </Badge>
                  {isRecentlySaved ? (
                    <Badge
                      className="bg-emerald-50 text-emerald-700 text-[9.5px] p-0.5 px-1 gap-0.5"
                      title="Most recently saved">
                      <CloudUpload className="h-2.5 w-2.5 text-emerald-600" />
                    </Badge>
                  ) : null}
                  {isRecentlyOpened ? (
                    <Badge
                      className="bg-cyan-50 text-cyan-700 text-[9.5px] p-0.5 px-1 gap-0.5"
                      title="Most recently opened">
                      <Clock className="h-2.5 w-2.5 text-cyan-600" />
                    </Badge>
                  ) : null}
                </div>
              </div>

              {/* Timestamps row */}
              <div className="mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] text-slate-400">
                <span>Saved: {formatDateTime(instance.lastSavedAt)}</span>
                <span>•</span>
                <span>Opened: {formatDateTime(instance.lastOpenedAt)}</span>
              </div>

              {/* Action Buttons row */}
              <div className="mt-2 flex items-center justify-between gap-2 pt-1.5 border-t border-slate-100">
                <div className="flex items-center gap-1.5">
                  <Button
                    className="h-6.5 px-2 gap-1 text-xs shadow-2xs"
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
                    size="sm">
                    <FolderOpen className="h-3 w-3" />
                    <span>Open</span>
                  </Button>
                  <Button
                    className="h-6.5 px-2 gap-1 text-xs bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100"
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
                    size="sm"
                    variant="secondary">
                    <Save className="h-3 w-3" />
                    <span>Save Tabs</span>
                  </Button>
                </div>

                <button
                  className="flex h-6 w-6 items-center justify-center rounded-md text-rose-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-50"
                  disabled={busy}
                  onClick={() => {
                    setBusy(true)
                    void removeInstanceRecord(instance.id)
                      .then(async () => {
                        toast.info(`Deleted instance "${instance.name}".`)
                        await refresh()
                      })
                      .finally(() => setBusy(false))
                  }}
                  title="Delete instance"
                  type="button">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )
        })}

        {instances.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-10 text-center text-xs text-slate-400">
            <LayoutGrid className="h-8 w-8 mb-1.5 text-slate-300" />
            <p>No saved instances yet.</p>
            <p className="text-[11px] text-slate-400">
              Click <strong>+ Create</strong> to snapshot your current
              workspace.
            </p>
          </div>
        ) : null}
      </div>

      {/* Info Dialog */}
      <InstanceInfoDialog onClose={infoDialog.onClose} open={infoDialog.open} />

      {/* Create Instance Dialog */}
      <CreateInstanceDialog
        onClose={createDialog.onClose}
        onCreate={handleCreateInstance}
        open={createDialog.open}
      />
    </Card>
  )
}
