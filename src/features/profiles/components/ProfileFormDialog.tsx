import {
  ArrowRightLeft,
  Ban,
  Edit2,
  Layers3,
  ListOrdered,
  PlusCircle,
  ScanSearch,
  X
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import type { ProfileRecord } from "../../../core"
import {
  Alert,
  Button,
  Input,
  Modal,
  Textarea,
  useKeyboardShortcuts
} from "../../../ui"
import { validateProfileName } from "../profileService"

export interface ProfileScopeSelection {
  batchUrl: boolean
  extractor: boolean
  blockSite: boolean
  redirect: boolean
  instances: boolean
}

export const DEFAULT_PROFILE_SCOPES: ProfileScopeSelection = {
  batchUrl: true,
  extractor: true,
  blockSite: true,
  redirect: true,
  instances: true
}

export interface ProfileFormData {
  id?: string
  name: string
  description: string
  scopes: ProfileScopeSelection
}

interface ProfileFormDialogProps {
  open: boolean
  profile?: ProfileRecord | null
  existingProfiles: ProfileRecord[]
  onClose: () => void
  onSubmit: (data: ProfileFormData) => Promise<void>
}

export const ProfileFormDialog = ({
  open,
  profile,
  existingProfiles,
  onClose,
  onSubmit
}: ProfileFormDialogProps) => {
  const isEdit = Boolean(profile)
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")
  const [scopes, setScopes] = useState<ProfileScopeSelection>(
    DEFAULT_PROFILE_SCOPES
  )
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      if (profile) {
        setName(profile.name)
        setDescription(profile.description || "")
        // In edit mode, check which scopes are present in the profile data
        setScopes({
          batchUrl: Boolean(profile.data.batchUrl),
          extractor: Boolean(profile.data.exportFormat),
          blockSite: Array.isArray(profile.data.blockedDomains),
          redirect: Array.isArray(profile.data.redirectRules),
          instances: Array.isArray(profile.data.instances)
        })
      } else {
        setName("")
        setDescription("")
        setScopes(DEFAULT_PROFILE_SCOPES)
      }
      setError("")
      setBusy(false)
    }
  }, [open, profile])

  const toggleScope = (key: keyof ProfileScopeSelection) => {
    setScopes((prev) => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  const selectAllScopes = () => {
    setScopes({
      batchUrl: true,
      extractor: true,
      blockSite: true,
      redirect: true,
      instances: true
    })
  }

  const handleSubmit = useCallback(async () => {
    if (busy || !name.trim()) return

    const validation = validateProfileName(
      name,
      existingProfiles,
      profile?.id ?? null
    )
    if (!validation.valid) {
      setError(validation.error ?? "Invalid profile name.")
      return
    }

    const hasAnyScope = Object.values(scopes).some(Boolean)
    if (!hasAnyScope) {
      setError("Please select at least one scope to include in this profile.")
      return
    }

    setBusy(true)
    setError("")
    try {
      await onSubmit({
        id: profile?.id,
        name: name.trim(),
        description: description.trim(),
        scopes
      })
      onClose()
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : isEdit
            ? "Failed to update profile."
            : "Failed to create profile."
      )
    } finally {
      setBusy(false)
    }
  }, [
    busy,
    description,
    existingProfiles,
    isEdit,
    name,
    onClose,
    onSubmit,
    profile?.id,
    scopes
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
    <Modal className="max-w-[440px]" onClose={onClose} open={open}>
      {/* Header */}
      <div className="relative border-b border-teal-100/80 bg-teal-50/85 px-4 py-3 text-slate-800">
        <button
          className="absolute right-3 top-3 rounded-lg p-1 text-slate-400 transition hover:bg-teal-100 hover:text-slate-700"
          onClick={onClose}
          title="Close (`)"
          type="button">
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal-100 text-teal-700">
            {isEdit ? (
              <Edit2 className="h-4 w-4" />
            ) : (
              <PlusCircle className="h-4 w-4" />
            )}
          </div>
          <div>
            <h2 className="text-sm font-bold tracking-tight text-slate-800">
              {isEdit ? "Edit Profile" : "Create New Profile"}
            </h2>
            <p className="text-[11px] text-slate-500">
              {isEdit
                ? "Update profile details and inclusion scopes"
                : "Save your extension configurations with selective scopes"}
            </p>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="space-y-3 p-4 text-xs">
        {/* Profile Name */}
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-slate-700">
            Profile Name
          </label>
          <Input
            autoFocus
            onChange={(event) => {
              setName(event.target.value)
              if (error) setError("")
            }}
            placeholder="e.g. Work Workspace, Dev Setup, Shopping"
            value={name}
          />
        </div>

        {/* Profile Description */}
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-slate-700">
            Description{" "}
            <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <Textarea
            className="h-16 text-xs resize-none"
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Notes or details about this profile..."
            rows={2}
            value={description}
          />
        </div>

        {/* Scope Selection Box */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between">
            <label className="block text-[11px] font-semibold text-slate-700">
              Included Scopes
            </label>
            <button
              className="text-[10.5px] font-medium text-teal-600 hover:text-teal-700 hover:underline cursor-pointer"
              onClick={selectAllScopes}
              type="button">
              Select All
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200/80 bg-slate-50/75 p-2.5">
            {/* Batch URL */}
            <label className="flex items-center gap-2 text-slate-700 text-[11.5px] cursor-pointer hover:text-teal-900 select-none">
              <input
                checked={scopes.batchUrl}
                className="h-3.5 w-3.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                onChange={() => toggleScope("batchUrl")}
                type="checkbox"
              />
              <span className="flex items-center gap-1.5">
                <ListOrdered className="h-3.5 w-3.5 text-slate-400" />
                <span>Batch Links</span>
              </span>
            </label>

            {/* URL Extractor */}
            <label className="flex items-center gap-2 text-slate-700 text-[11.5px] cursor-pointer hover:text-teal-900 select-none">
              <input
                checked={scopes.extractor}
                className="h-3.5 w-3.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                onChange={() => toggleScope("extractor")}
                type="checkbox"
              />
              <span className="flex items-center gap-1.5">
                <ScanSearch className="h-3.5 w-3.5 text-slate-400" />
                <span>URL Extractor</span>
              </span>
            </label>

            {/* Block Site */}
            <label className="flex items-center gap-2 text-slate-700 text-[11.5px] cursor-pointer hover:text-teal-900 select-none">
              <input
                checked={scopes.blockSite}
                className="h-3.5 w-3.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                onChange={() => toggleScope("blockSite")}
                type="checkbox"
              />
              <span className="flex items-center gap-1.5">
                <Ban className="h-3.5 w-3.5 text-slate-400" />
                <span>Block Site</span>
              </span>
            </label>

            {/* Redirect Rules */}
            <label className="flex items-center gap-2 text-slate-700 text-[11.5px] cursor-pointer hover:text-teal-900 select-none">
              <input
                checked={scopes.redirect}
                className="h-3.5 w-3.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                onChange={() => toggleScope("redirect")}
                type="checkbox"
              />
              <span className="flex items-center gap-1.5">
                <ArrowRightLeft className="h-3.5 w-3.5 text-slate-400" />
                <span>Redirect Rules</span>
              </span>
            </label>

            {/* Instances Workspace */}
            <label className="col-span-2 flex items-center gap-2 text-slate-700 text-[11.5px] cursor-pointer hover:text-teal-900 select-none border-t border-slate-200/60 pt-2 mt-0.5">
              <input
                checked={scopes.instances}
                className="h-3.5 w-3.5 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                onChange={() => toggleScope("instances")}
                type="checkbox"
              />
              <span className="flex items-center gap-1.5">
                <Layers3 className="h-3.5 w-3.5 text-slate-400" />
                <span>Instances (Saved workspaces & tabs)</span>
              </span>
            </label>
          </div>
        </div>

        {error ? <Alert tone="error">{error}</Alert> : null}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-end gap-2 border-t border-slate-100 bg-slate-50/75 p-3">
        <Button disabled={busy} onClick={onClose} size="sm" variant="ghost">
          Cancel
        </Button>
        <Button
          disabled={busy || !name.trim()}
          onClick={() => {
            void handleSubmit()
          }}
          size="sm">
          {busy
            ? isEdit
              ? "Saving..."
              : "Creating..."
            : isEdit
              ? "Save Changes"
              : "Create Profile"}
        </Button>
      </div>
    </Modal>
  )
}
