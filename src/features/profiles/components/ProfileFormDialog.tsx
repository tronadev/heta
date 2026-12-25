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

import {
  resolveLocalizedMessage,
  type ProfileRecord,
  type ProfileScopeId,
  type ProfileScopeSelection
} from "../../../core"
import { useTranslation } from "../../../core/i18n/react"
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
  const { t } = useTranslation()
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
      setError(
        resolveLocalizedMessage(
          validation,
          t,
          t("profiles.formDialog.invalidName")
        )
      )
      return
    }

    const hasAnyScope = Object.values(scopes).some(Boolean)
    if (!hasAnyScope) {
      setError(t("profiles.formDialog.selectAtLeastOneScope"))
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
            ? t("profiles.formDialog.updateFailed")
            : t("profiles.formDialog.createFailed")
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
    scopes,
    t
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
        closeAriaLabel={t("common.modal.close")}
        closeTitle={t("common.modal.closeWithKey")}
        description={
          isEdit
            ? t("profiles.formDialog.editDescription")
            : t("profiles.formDialog.createDescription")
        }
        icon={
          isEdit ? (
            <Edit2 className="h-4 w-4" />
          ) : (
            <PlusCircle className="h-4 w-4" />
          )
        }
        onClose={onClose}
        title={
          isEdit
            ? t("profiles.formDialog.editTitle")
            : t("profiles.formDialog.createTitle")
        }
      />

      <div className="space-y-3 p-4 text-xs">
        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-heta-text-secondary">
            {t("profiles.formDialog.nameLabel")}
          </label>
          <Input
            autoFocus
            onChange={(event) => {
              setName(event.target.value)
              if (error) setError("")
            }}
            placeholder={t("profiles.formDialog.namePlaceholder")}
            value={name}
          />
        </div>

        <div className="space-y-1">
          <label className="block text-[11px] font-semibold text-heta-text-secondary">
            {t("profiles.formDialog.descriptionLabel")}{" "}
            <span className="font-normal text-heta-muted">
              {t("profiles.formDialog.optionalLabel")}
            </span>
          </label>
          <Textarea
            className="h-16 resize-none text-xs"
            onChange={(event) => setDescription(event.target.value)}
            placeholder={t("profiles.formDialog.descriptionPlaceholder")}
            rows={2}
            value={description}
          />
        </div>

        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between">
            <label className="block text-[11px] font-semibold text-heta-text-secondary">
              {t("profiles.formDialog.includedScopesLabel")}
            </label>
            <button
              className="cursor-pointer text-[10.5px] font-medium text-heta-accent hover:underline"
              onClick={selectAllScopes}
              type="button">
              {t("common.actions.selectAll")}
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
                      <span>{t(`profiles.scopes.${def.id}.description`)}</span>
                    </span>
                  }
                  onChange={() => toggleScope(def.id)}
                />
              )
            })}
          </div>

          {isEdit ? (
            <p className="text-[10.5px] leading-snug text-heta-muted">
              {t("profiles.formDialog.editScopesHint")}
            </p>
          ) : null}
        </div>

        {error ? <Alert tone="error">{error}</Alert> : null}
      </div>

      <ModalFooter>
        <Button disabled={busy} onClick={onClose} size="sm" variant="ghost">
          {t("common.actions.cancel")}
        </Button>
        <Button
          disabled={busy || !name.trim()}
          onClick={() => {
            void handleSubmit()
          }}
          size="sm">
          {busy
            ? isEdit
              ? t("common.states.saving")
              : t("common.states.creating")
            : isEdit
              ? t("common.actions.saveChanges")
              : t("profiles.formDialog.createButton")}
        </Button>
      </ModalFooter>
    </Modal>
  )
}
