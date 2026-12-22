import { UserRound } from "lucide-react"
import { useEffect, useState } from "react"

import {
  LocalizedError,
  resolveLocalizedMessage,
  type PersistedCurrentState,
  type ProfileOperationResult,
  type ProfileRecord
} from "../../core"
import { useTranslation } from "../../core/i18n/react"
import { EmptyState, useConfirm, useDialog, useToast } from "../../ui"
import { ProfileCard } from "./components/ProfileCard"
import {
  ProfileFormDialog,
  type ProfileFormData
} from "./components/ProfileFormDialog"
import { ProfileInfoDialog } from "./components/ProfileInfoDialog"
import { ProfilesHeader } from "./components/ProfilesHeader"
import { useProfiles } from "./hooks/useProfiles"
import { getIncludedProfileScopes } from "./profileScopes"
import {
  applyProfile,
  createProfileFromCurrentState,
  deleteProfileWithActiveCleanup,
  exportProfiles,
  exportSingleProfile,
  importProfilesFromJson,
  saveCurrentStateToProfile,
  updateProfileFromForm
} from "./profileService"

interface ProfilesFeatureProps {
  currentState: PersistedCurrentState
  onApplyCurrentState: (nextState: PersistedCurrentState) => void | Promise<void>
}

export const ProfilesFeature = ({
  currentState,
  onApplyCurrentState
}: ProfilesFeatureProps) => {
  const {
    profiles,
    sortedProfiles,
    activeProfileId,
    busy,
    refresh,
    runOperation
  } = useProfiles()

  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [selectedProfile, setSelectedProfile] = useState<ProfileRecord | null>(
    null
  )

  const { t } = useTranslation()
  const toast = useToast()
  const confirm = useConfirm()
  const infoDialog = useDialog()
  const formDialog = useDialog()

  useEffect(() => {
    const handleDocumentClick = () => {
      if (menuOpenId) setMenuOpenId(null)
    }
    document.addEventListener("click", handleDocumentClick)
    return () => {
      document.removeEventListener("click", handleDocumentClick)
    }
  }, [menuOpenId])

  const executeWithToast = async <T = undefined>(
    operation: () => Promise<ProfileOperationResult<T>>,
    silentSuccess = false
  ) => {
    const result = await runOperation(operation)
    if (result.success) {
      if (!silentSuccess) {
        toast.success(resolveLocalizedMessage(result, t))
      }
    } else {
      toast.error(resolveLocalizedMessage(result, t))
    }
    return result
  }

  const handleOpenCreate = () => {
    setSelectedProfile(null)
    formDialog.onOpen()
  }

  const handleOpenEdit = (profile: ProfileRecord) => {
    setSelectedProfile(profile)
    setMenuOpenId(null)
    formDialog.onOpen()
  }

  const handleFormSubmit = async (formData: ProfileFormData) => {
    if (formData.id) {
      await executeWithToast(
        () =>
          updateProfileFromForm(
            {
              id: formData.id!,
              name: formData.name,
              description: formData.description,
              scopes: formData.scopes
            },
            currentState
          ),
        true
      )
      return
    }

    await executeWithToast(
      () =>
        createProfileFromCurrentState(
          {
            name: formData.name,
            description: formData.description,
            scopes: formData.scopes
          },
          currentState
        ),
      true
    )
  }

  const handleImportFile = (file: File) => {
    void file
      .text()
      .then((text) => importProfilesFromJson(text))
      .then((count) => {
        toast.success(t("profiles.toasts.imported", { count }))
        return refresh()
      })
      .catch((err) => {
        if (err instanceof LocalizedError) {
          toast.error(
            resolveLocalizedMessage(err, t, t("profiles.toasts.invalidJson"))
          )
          return
        }
        toast.error(
          err instanceof Error && err.message
            ? err.message
            : t("profiles.toasts.invalidJson")
        )
      })
  }

  const handleSaveSnapshot = async (profile: ProfileRecord) => {
    const scopeLabels = getIncludedProfileScopes(profile.data).map((def) =>
      t(`profiles.scopes.${def.id}.label`)
    )
    const ok = await confirm({
      title: t("profiles.confirm.saveTitle", { name: profile.name }),
      description: t("profiles.confirm.saveDescription", {
        scopes: scopeLabels.join(", ")
      }),
      confirmLabel: t("profiles.confirm.saveConfirm"),
      variant: "warning"
    })
    if (!ok) return

    await executeWithToast(() =>
      saveCurrentStateToProfile(profile.id, currentState)
    )
  }

  const handleLoadProfile = async (profile: ProfileRecord) => {
    const scopeLabels = getIncludedProfileScopes(profile.data).map((def) => {
      const label = t(`profiles.scopes.${def.id}.label`)
      if (def.id === "batchUrl") {
        const count = profile.data.batchUrl?.generatedUrls?.length ?? 0
        if (count > 0) {
          return t("profiles.scopes.batchUrl.summaryUrls", { count })
        }
        if (profile.data.batchUrl?.urlPattern) {
          return t("profiles.scopes.batchUrl.summaryPattern")
        }
        return t("profiles.scopes.summaryEmpty", { label })
      }
      if (def.id === "extractor") return label
      const arr =
        def.id === "blockSite"
          ? profile.data.blockedDomains
          : def.id === "redirect"
            ? profile.data.redirectRules
            : profile.data.instances
      const count = Array.isArray(arr) ? arr.length : 0
      return count > 0
        ? t("profiles.scopes.summaryCount", { label, count })
        : t("profiles.scopes.summaryEmpty", { label })
    })
    const ok = await confirm({
      title: t("profiles.confirm.loadTitle", { name: profile.name }),
      description: t("profiles.confirm.loadDescription", {
        scopes: scopeLabels.join(", ")
      }),
      confirmLabel: t("profiles.confirm.loadConfirm"),
      variant: "primary"
    })
    if (!ok) return

    await executeWithToast(() =>
      applyProfile(profile, { onStateApplied: onApplyCurrentState })
    )
  }

  const handleExportAll = () => {
    void exportProfiles().then((count) => {
      if (count === 0) {
        toast.info(t("profiles.toasts.noProfilesToExport"))
      }
    })
  }

  const handleExportSingle = (profile: ProfileRecord) => {
    setMenuOpenId(null)
    exportSingleProfile(profile)
  }

  const handleDelete = async (profile: ProfileRecord) => {
    setMenuOpenId(null)

    const ok = await confirm({
      title: t("profiles.confirm.deleteTitle", { name: profile.name }),
      description: t("profiles.confirm.deleteDescription", {
        name: profile.name
      }),
      confirmLabel: t("profiles.confirm.deleteConfirm"),
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    await executeWithToast(() => deleteProfileWithActiveCleanup(profile), true)
  }

  return (
    <div className="flex h-full flex-col space-y-2">
      <ProfilesHeader
        onExportAll={handleExportAll}
        onImportFile={handleImportFile}
        onOpenCreate={handleOpenCreate}
        onOpenInfo={infoDialog.onOpen}
        profileCount={profiles.length}
      />

      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pt-0.5">
        {sortedProfiles.map((profile, index) => (
          <ProfileCard
            actions={{
              onDelete: (target) => void handleDelete(target),
              onEdit: handleOpenEdit,
              onExport: handleExportSingle,
              onLoad: (target) => void handleLoadProfile(target),
              onSaveSnapshot: (target) => void handleSaveSnapshot(target),
              onToggleMenu: () =>
                setMenuOpenId(menuOpenId === profile.id ? null : profile.id)
            }}
            key={profile.id}
            profile={profile}
            status={{
              busy,
              isActive: activeProfileId === profile.id,
              isMenuOpen: menuOpenId === profile.id,
              openUpward:
                sortedProfiles.length >= 4 && index >= sortedProfiles.length - 1
            }}
          />
        ))}

        {sortedProfiles.length === 0 ? (
          <EmptyState
            className="py-12"
            description={
              <span>
                {t("profiles.empty.descriptionPrefix")}
                <strong>{t("profiles.empty.createHighlight")}</strong>
                {t("profiles.empty.orText")}
                <strong>{t("profiles.empty.importHighlight")}</strong>
                {t("profiles.empty.descriptionSuffix")}
              </span>
            }
            icon={<UserRound className="h-5 w-5" />}
            title={t("profiles.empty.title")}
          />
        ) : null}
      </div>

      <ProfileInfoDialog onClose={infoDialog.onClose} open={infoDialog.open} />

      <ProfileFormDialog
        existingProfiles={profiles}
        onClose={() => {
          formDialog.onClose()
          setSelectedProfile(null)
        }}
        onSubmit={handleFormSubmit}
        open={formDialog.open}
        profile={selectedProfile}
      />
    </div>
  )
}
