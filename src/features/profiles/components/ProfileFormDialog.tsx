import {
  ArrowRightLeft,
  Ban,
  Edit2,
  Layers3,
  ListOrdered,
  PlusCircle,
  ScanSearch
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import type { ProfileRecord } from "../../../core"
import {
  Alert,
  Button,
  Checkbox,
  Input,
  Modal,
  ModalFooter,
  ModalHeader,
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
      <ModalHeader
        closeTitle="Close (`)"
        description={
          isEdit
            ? "Update profile details and inclusion scopes"
            : "Save your extension configurations with selective scopes"
        }
        icon={
          isEdit ? (
            <Edit2 className="h-4 w-4" />
          ) : (
            <PlusCircle className="h-4 w-4" />
          )
        }
        onClose={onClose}
        title={isEdit ? "Edit Profile" : "Create New Profile"}
      />

      {/* Body */}
      <div className="space-y-3 p-4 text-xs">
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-heta-text-secondary">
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

        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-heta-text-secondary">
            Description{" "}
            <span className="font-normal text-heta-muted">(optional)</span>
          </label>
          <Textarea
            className="h-16 resize-none text-xs"
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Notes or details about this profile..."
            rows={2}
            value={description}
          />
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between">
            <label className="block text-[11px] font-semibold text-heta-text-secondary">
              Included Scopes
            </label>
            <button
              className="cursor-pointer text-[10.5px] font-medium text-heta-accent hover:underline"
              onClick={selectAllScopes}
              type="button">
              Select All
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-heta-border pt-2.5">
            <Checkbox
              checked={scopes.batchUrl}
              className="h-3.5 w-3.5"
              containerClassName="select-none text-[11.5px] text-heta-text-secondary hover:text-heta-text"
              label={
                <span className="flex items-center gap-1.5">
                  <ListOrdered className="h-3.5 w-3.5 text-heta-muted" />
                  <span>Batch Links</span>
                </span>
              }
              onChange={() => toggleScope("batchUrl")}
            />

            <Checkbox
              checked={scopes.extractor}
              className="h-3.5 w-3.5"
              containerClassName="select-none text-[11.5px] text-heta-text-secondary hover:text-heta-text"
              label={
                <span className="flex items-center gap-1.5">
                  <ScanSearch className="h-3.5 w-3.5 text-heta-muted" />
                  <span>URL Extractor</span>
                </span>
              }
              onChange={() => toggleScope("extractor")}
            />

            <Checkbox
              checked={scopes.blockSite}
              className="h-3.5 w-3.5"
              containerClassName="select-none text-[11.5px] text-heta-text-secondary hover:text-heta-text"
              label={
                <span className="flex items-center gap-1.5">
                  <Ban className="h-3.5 w-3.5 text-heta-muted" />
                  <span>Block Site</span>
                </span>
              }
              onChange={() => toggleScope("blockSite")}
            />

            <Checkbox
              checked={scopes.redirect}
              className="h-3.5 w-3.5"
              containerClassName="select-none text-[11.5px] text-heta-text-secondary hover:text-heta-text"
              label={
                <span className="flex items-center gap-1.5">
                  <ArrowRightLeft className="h-3.5 w-3.5 text-heta-muted" />
                  <span>Redirect Rules</span>
                </span>
              }
              onChange={() => toggleScope("redirect")}
            />

            <Checkbox
              checked={scopes.instances}
              className="h-3.5 w-3.5"
              containerClassName="col-span-2 mt-0.5 select-none border-t border-heta-border-subtle pt-2 text-[11.5px] text-heta-text-secondary hover:text-heta-text"
              label={
                <span className="flex items-center gap-1.5">
                  <Layers3 className="h-3.5 w-3.5 text-heta-muted" />
                  <span>Instances (Saved workspaces &amp; tabs)</span>
                </span>
              }
              onChange={() => toggleScope("instances")}
            />
          </div>
        </div>

        {error ? <Alert tone="error">{error}</Alert> : null}
      </div>

      <ModalFooter>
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
      </ModalFooter>
    </Modal>
  )
}
