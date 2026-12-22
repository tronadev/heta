import { UserRound } from "lucide-react"
import { useEffect, useState } from "react"

import type {
  PersistedCurrentState,
  ProfileOperationResult,
  ProfileRecord
} from "../../core"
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
        toast.success(result.message)
      }
    } else {
      toast.error(result.message)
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
        toast.success(`Imported ${count} profile(s).`)
        return refresh()
      })
      .catch((err) => {
        toast.error(
          err instanceof Error && err.message
            ? err.message
            : "Invalid profile JSON file."
        )
      })
  }

  const handleSaveSnapshot = async (profile: ProfileRecord) => {
    const scopeLabels = getIncludedProfileScopes(profile.data).map(
      (def) => def.label
    )
    const ok = await confirm({
      title: `Update profile "${profile.name}"?`,
      description: `Overwrite saved snapshot for: ${scopeLabels.join(", ")} with your current workspace state?`,
      confirmLabel: "Save Snapshot",
      variant: "warning"
    })
    if (!ok) return

    await executeWithToast(() =>
      saveCurrentStateToProfile(profile.id, currentState)
    )
  }

  const handleLoadProfile = async (profile: ProfileRecord) => {
    const scopeSummaries = getIncludedProfileScopes(profile.data).map((def) =>
      def.formatSummary(profile.data)
    )
    const ok = await confirm({
      title: `Load profile "${profile.name}"?`,
      description: `This will replace the following scope(s) in your current workspace: ${scopeSummaries.join(", ")}. Unselected scopes will be kept intact.`,
      confirmLabel: "Load Profile",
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
        toast.info("No profiles to export.")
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
      title: `Delete profile "${profile.name}"?`,
      description: `Are you sure you want to delete profile "${profile.name}"? This action cannot be undone.`,
      confirmLabel: "Delete Profile",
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
                Click <strong>+ Create</strong> or <strong>Import</strong> to
                get started.
              </span>
            }
            icon={<UserRound className="h-5 w-5" />}
            title="No profiles available"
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
