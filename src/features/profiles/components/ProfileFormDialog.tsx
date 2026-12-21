import {
  ArrowRightLeft,
  Ban,
  Edit2,
  Layers3,
  ListOrdered,
  PlusCircle,
  ScanSearch,
  type LucideIcon
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import type {
  ProfileRecord,
  ProfileScopeId,
  ProfileScopeSelection
} from "../../../core"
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
import { validateProfileName } from "../profileDomain"
import {
  DEFAULT_PROFILE_SCOPES,
  extractProfileScopeSelection,
  PROFILE_SCOPE_DEFINITIONS
} from "../profileScopes"

const SCOPE_ICONS: Record<ProfileScopeId, LucideIcon> = {
  batchUrl: ListOrdered,
  extractor: ScanSearch,
  blockSite: Ban,
  redirect: ArrowRightLeft,
  instances: Layers3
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
        setScopes(extractProfileScopeSelection(profile.data))
      } else {
        setName("")
        setDescription("")
        setScopes(DEFAULT_PROFILE_SCOPES)
      }
      setError("")
      setBusy(false)
    }
  }, [open, profile])

  const toggleScope = (key: ProfileScopeId) => {
    setScopes((prev) => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  const selectAllScopes = () => {
    setScopes({ ...DEFAULT_PROFILE_SCOPES })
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
            {PROFILE_SCOPE_DEFINITIONS.map((def) => {
              const Icon = SCOPE_ICONS[def.id]
              const isFullWidth = def.id === "instances"
              return (
                <Checkbox
                  checked={scopes[def.id]}
                  className="h-3.5 w-3.5"
                  containerClassName={
                    isFullWidth
                      ? "col-span-2 mt-0.5 select-none border-t border-heta-border-subtle pt-2 text-[11.5px] text-heta-text-secondary hover:text-heta-text"
                      : "select-none text-[11.5px] text-heta-text-secondary hover:text-heta-text"
                  }
                  key={def.id}
                  label={
                    <span className="flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5 text-heta-muted" />
                      <span>{def.description}</span>
                    </span>
                  }
                  onChange={() => toggleScope(def.id)}
                />
              )
            })}
          </div>

          {isEdit ? (
            <p className="text-[10.5px] leading-snug text-heta-muted">
              Unchecked scopes will be removed; newly checked scopes capture
              your current workspace; unchanged scopes keep their saved
              snapshot.
            </p>
          ) : null}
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
