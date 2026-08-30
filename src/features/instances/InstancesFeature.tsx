import { useEffect, useMemo, useState } from "react"

import {
  formatDateTime,
  INSTANCE_COLORS,
  saveInstanceAppendMode,
  getInstanceAppendMode,
  type InstanceRecord
} from "../../core"
import { Alert, Badge, Button, Checkbox, Input, Section } from "../../ui"
import {
  createNewInstance,
  getMostRecentlyOpened,
  getMostRecentlySaved,
  initializeInstanceSystem,
  loadInstances,
  openInstanceTabs,
  removeInstanceRecord,
  saveCurrentTabsToInstance,
  validateInstanceName
} from "./instanceService"

export const InstancesFeature = () => {
  const [instances, setInstances] = useState<InstanceRecord[]>([])
  const [newName, setNewName] = useState("")
  const [newColor, setNewColor] = useState<string>(INSTANCE_COLORS[0])
  const [withCurrentTabs, setWithCurrentTabs] = useState(true)
  const [appendMode, setAppendMode] = useState(false)
  const [error, setError] = useState("")
  const [message, setMessage] = useState("")
  const [busy, setBusy] = useState(false)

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

  const handleCreate = async () => {
    const validation = validateInstanceName(newName)
    if (!validation.valid) {
      setMessage("")
      setError(validation.error ?? "Invalid instance name.")
      return
    }

    setBusy(true)
    try {
      await createNewInstance(
        {
          name: newName,
          color: newColor,
          icon: "grid"
        },
        withCurrentTabs
      )
      setNewName("")
      setMessage("Instance created.")
      setError("")
      await refresh()
    } finally {
      setBusy(false)
    }
  }

  return (
    <Section
      actions={
        <Badge className="bg-sky-100 text-sky-700">{instances.length} instances</Badge>
      }
      description="Create workspace snapshots and reopen them on demand."
      title="Instance Manager">
      <div className="grid grid-cols-1 gap-2">
        <Input
          onChange={(event) => setNewName(event.target.value)}
          placeholder="New instance name"
          value={newName}
        />

        <div className="flex flex-wrap gap-2">
          {INSTANCE_COLORS.map((color) => (
            <button
              className={`h-6 w-6 rounded-full border-2 ${
                color === newColor ? "border-slate-800" : "border-white"
              }`}
              key={color}
              onClick={() => setNewColor(color)}
              style={{ backgroundColor: color }}
              type="button"
            />
          ))}
        </div>

        <div className="flex items-center justify-between">
          <Checkbox
            checked={withCurrentTabs}
            label="Create with current tabs"
            onChange={(event) => setWithCurrentTabs(event.target.checked)}
          />
          <Button
            disabled={busy}
            onClick={() => {
              void handleCreate()
            }}
            size="sm"
            variant="secondary">
            Create
          </Button>
        </div>

        <Checkbox
          checked={appendMode}
          label="Append tabs when opening an instance"
          onChange={(event) => {
            const checked = event.target.checked
            setAppendMode(checked)
            void saveInstanceAppendMode(checked)
          }}
        />

        <div className="max-h-[230px] space-y-2 overflow-auto rounded-lg border border-[var(--heta-border)] bg-white/70 p-2">
          {instances.map((instance) => (
            <div
              className="rounded-lg border border-slate-200 bg-white p-2 text-xs"
              key={instance.id}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="inline-block h-3 w-3 rounded-full"
                    style={{ backgroundColor: instance.color }}
                  />
                  <p className="truncate font-semibold text-slate-700">{instance.name}</p>
                </div>
                <Badge>{instance.tabs.length} tabs</Badge>
              </div>

              <p className="mt-1 text-slate-500">
                Saved: {formatDateTime(instance.lastSavedAt)}
              </p>
              <p className="text-slate-500">
                Opened: {formatDateTime(instance.lastOpenedAt)}
              </p>

              <div className="mt-2 flex flex-wrap gap-2">
                <Button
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
                  variant="ghost">
                  Save Tabs
                </Button>
                <Button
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
                  Open
                </Button>
                <Button
                  disabled={busy}
                  onClick={() => {
                    setBusy(true)
                    void removeInstanceRecord(instance.id)
                      .then(async () => {
                        setError("")
                        setMessage("Instance deleted.")
                        await refresh()
                      })
                      .finally(() => setBusy(false))
                  }}
                  size="sm"
                  variant="danger">
                  Delete
                </Button>
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                {mostRecentSaved?.id === instance.id ? (
                  <Badge className="bg-emerald-100 text-emerald-700">Most recently saved</Badge>
                ) : null}
                {mostRecentOpened?.id === instance.id ? (
                  <Badge className="bg-cyan-100 text-cyan-700">Most recently opened</Badge>
                ) : null}
              </div>
            </div>
          ))}

          {instances.length === 0 ? (
            <p className="text-xs text-slate-500">No instances available.</p>
          ) : null}
        </div>
      </div>

      {error ? <Alert tone="error">{error}</Alert> : null}
      {message ? <Alert tone="success">{message}</Alert> : null}
    </Section>
  )
}
