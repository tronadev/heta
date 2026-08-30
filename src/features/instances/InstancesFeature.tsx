import {
  Clock,
  FolderOpen,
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
import { Alert, Badge, Button, Checkbox, Section, useDialog } from "../../ui"
import {
  CreateInstanceDialog,
  INSTANCE_ICON_MAP
} from "./components/CreateInstanceDialog"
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
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)
  const createDialog = useDialog()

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

  const mostRecentSaved = useMemo(() => getMostRecentlySaved(instances), [instances])
  const mostRecentOpened = useMemo(() => getMostRecentlyOpened(instances), [instances])

  const handleCreateInstance = async (
    data: { name: string; color: string; icon: string },
    withCurrentTabs: boolean
  ) => {
    await createNewInstance(data, withCurrentTabs)
    setMessage(`Created instance "${data.name}".`)
    setError("")
    await refresh()
  }

  return (
    <Section
      actions={
        <div className="flex items-center gap-1.5">
          <Button
            className="gap-1 bg-teal-50 text-teal-700 hover:bg-teal-100 hover:text-teal-800"
            onClick={createDialog.onOpen}
            size="sm"
            variant="secondary">
            <Plus className="h-3.5 w-3.5 text-teal-600" />
            <span>New Instance</span>
          </Button>
          <Badge className="bg-sky-50 text-sky-700 font-mono text-[10px]">
            {instances.length}
          </Badge>
        </div>
      }
      description="Save current tab workspaces as snapshots and restore them later."
      title="Instance Manager">
      <div className="grid grid-cols-1 gap-2.5">
        {/* Global settings */}
        <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-white/70 px-3 py-2 text-xs">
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

        {/* Instance List */}
        <div className="max-h-[300px] space-y-2 overflow-y-auto rounded-xl border border-[var(--heta-border)] bg-white/70 p-2">
          {instances.map((instance) => {
            const IconComponent = INSTANCE_ICON_MAP[instance.icon] ?? LayoutGrid

            return (
              <div
                className="rounded-xl border border-slate-200/80 bg-white p-2.5 shadow-xs transition hover:border-teal-200 hover:shadow-sm"
                key={instance.id}>
                {/* Top row: Icon + Name + Badge */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <div
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white shadow-xs"
                      style={{ backgroundColor: instance.color }}>
                      <IconComponent className="h-3.5 w-3.5" />
                    </div>
                    <p className="truncate font-bold text-slate-800 text-xs">
                      {instance.name}
                    </p>
                  </div>
                  <Badge className="bg-slate-100 font-mono text-[10px] text-slate-700">
                    {instance.tabs.length} tabs
                  </Badge>
                </div>

                {/* Timestamps */}
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[10.5px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <Save className="h-3 w-3 text-slate-400" />
                    <span>Saved: {formatDateTime(instance.lastSavedAt)}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3 text-slate-400" />
                    <span>Opened: {formatDateTime(instance.lastOpenedAt)}</span>
                  </span>
                </div>

                {/* Action buttons */}
                <div className="mt-2.5 flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <Button
                      className="gap-1 shadow-xs"
                      disabled={busy}
                      onClick={() => {
                        setBusy(true)
                        void openInstanceTabs(instance.id, appendMode)
                          .then((result) => {
                            if (result.success) {
                              setError("")
                              setMessage(result.message)
                              return refresh()
                            }
                            setMessage("")
                            setError(result.message)
                          })
                          .finally(() => setBusy(false))
                      }}
                      size="sm">
                      <FolderOpen className="h-3 w-3" />
                      <span>Open</span>
                    </Button>
                    <Button
                      className="gap-1 bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100"
                      disabled={busy}
                      onClick={() => {
                        setBusy(true)
                        void saveCurrentTabsToInstance(instance.id)
                          .then((result) => {
                            if (result.success) {
                              setError("")
                              setMessage(result.message)
                              return refresh()
                            }
                            setMessage("")
                            setError(result.message)
                          })
                          .finally(() => setBusy(false))
                      }}
                      size="sm"
                      variant="secondary">
                      <Save className="h-3 w-3" />
                      <span>Save Current Tabs</span>
                    </Button>
                  </div>

                  <Button
                    className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                    disabled={busy}
                    onClick={() => {
                      setBusy(true)
                      void removeInstanceRecord(instance.id)
                        .then(async () => {
                          setError("")
                          setMessage(`Deleted instance "${instance.name}".`)
                          await refresh()
                        })
                        .finally(() => setBusy(false))
                    }}
                    size="sm"
                    title="Delete instance"
                    variant="ghost">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>

                {/* Status Badges */}
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {mostRecentSaved?.id === instance.id ? (
                    <Badge className="bg-emerald-50 text-emerald-700 text-[9.5px]">
                      Most recently saved
                    </Badge>
                  ) : null}
                  {mostRecentOpened?.id === instance.id ? (
                    <Badge className="bg-cyan-50 text-cyan-700 text-[9.5px]">
                      Most recently opened
                    </Badge>
                  ) : null}
                </div>
              </div>
            )
          })}

          {instances.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-400">
              No saved instances yet. Click <strong>+ New Instance</strong> to save your current workspace.
            </div>
          ) : null}
        </div>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}

      {/* Create Instance Dialog */}
      <CreateInstanceDialog
        onClose={createDialog.onClose}
        onCreate={handleCreateInstance}
        open={createDialog.open}
      />
    </Section>
  )
}
