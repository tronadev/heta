import { UserRound } from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import {
  getActiveProfileId,
  getInstanceOpenMode,
  loadInstances,
  reconcileLinkedInstanceAfterBulkReplace,
  replaceAllInstances,
  saveActiveProfileId,
  saveInstanceOpenMode,
  type PersistedCurrentState,
  type ProfileData,
  type ProfileRecord
} from "../../core"
import { EmptyState, useConfirm, useDialog, useToast } from "../../ui"
import { ProfileCard } from "./components/ProfileCard"
import {
  ProfileFormDialog,
  type ProfileFormData
} from "./components/ProfileFormDialog"
import { ProfileInfoDialog } from "./components/ProfileInfoDialog"
import { ProfilesHeader } from "./components/ProfilesHeader"
import {
  createProfile,
  deleteProfileRecord,
  exportProfiles,
  exportSingleProfile,
  importProfilesFromJson,
  loadProfiles,
  saveProfileRecord
} from "./profileService"

interface ProfilesFeatureProps {
  currentState: PersistedCurrentState
  onLoadProfile: (profileData: ProfileData) => void | Promise<void>
}

export const ProfilesFeature = ({
  currentState,
  onLoadProfile
}: ProfilesFeatureProps) => {
  const [profiles, setProfiles] = useState<ProfileRecord[]>([])
  const [activeProfileId, setActiveProfileIdState] = useState<string | null>(
    null
  )
  const [busy, setBusy] = useState(false)
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [selectedProfile, setSelectedProfile] = useState<ProfileRecord | null>(
    null
  )

  const toast = useToast()
  const confirm = useConfirm()
  const infoDialog = useDialog()
  const formDialog = useDialog()

  const refresh = async () => {
    const loadedProfiles = await loadProfiles()
    setProfiles(loadedProfiles)
    const active = await getActiveProfileId()
    setActiveProfileIdState(active)
  }

  useEffect(() => {
    void refresh()
  }, [])

  useEffect(() => {
    const handleDocumentClick = () => {
      if (menuOpenId) setMenuOpenId(null)
    }
    document.addEventListener("click", handleDocumentClick)
    return () => {
      document.removeEventListener("click", handleDocumentClick)
    }
  }, [menuOpenId])

  const sortedProfiles = useMemo(() => {
    return [...profiles].sort((a, b) => {
      if (a.id === activeProfileId) return -1
      if (b.id === activeProfileId) return 1
      return new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
    })
  }, [profiles, activeProfileId])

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
    const instances = await loadInstances()
    const openMode = await getInstanceOpenMode()

    if (formData.id) {
      const target = profiles.find((p) => p.id === formData.id)
      if (!target) return

      const updated: ProfileRecord = {
        ...target,
        name: formData.name,
        description: formData.description,
        modifiedAt: new Date().toISOString()
      }

      const saved = await saveProfileRecord(updated)
      if (saved) {
        toast.success(`Updated profile "${formData.name}".`)
      } else {
        toast.error("Failed to update profile.")
      }
    } else {
      const dataToSave: Partial<ProfileData> = {}

      if (formData.scopes.batchUrl) {
        dataToSave.batchUrl = currentState.batchUrl
      }
      if (formData.scopes.extractor) {
        dataToSave.exportFormat = currentState.exportFormat
      }
      if (formData.scopes.blockSite) {
        dataToSave.blockedDomains = currentState.blockedDomains
      }
      if (formData.scopes.redirect) {
        dataToSave.redirectRules = currentState.redirectRules
      }
      if (formData.scopes.instances) {
        dataToSave.instances = instances
        dataToSave.instanceOpenMode = openMode
      }

      const newProfile = createProfile(
        formData.name,
        formData.description,
        dataToSave as ProfileData
      )

      const saved = await saveProfileRecord(newProfile)
      if (!saved) {
        toast.error("Failed to create profile.")
        return
      }

      await saveActiveProfileId(newProfile.id)
      setActiveProfileIdState(newProfile.id)
      toast.success(`Created and activated "${formData.name}".`)
    }
    await refresh()
  }

  const handleImportFile = (file: File) => {
    void file
      .text()
      .then((text) => importProfilesFromJson(text))
      .then((count) => {
        toast.success(`Imported ${count} profile(s).`)
        return refresh()
      })
      .catch(() => {
        toast.error("Invalid profile JSON file.")
      })
  }

  const handleLoadProfile = async (profile: ProfileRecord) => {
    setBusy(true)
    try {
      await saveActiveProfileId(profile.id)
      setActiveProfileIdState(profile.id)

      if (profile.data.instances) {
        await replaceAllInstances(profile.data.instances)
        await reconcileLinkedInstanceAfterBulkReplace()
      }

      if (profile.data.instanceOpenMode) {
        await saveInstanceOpenMode(profile.data.instanceOpenMode)
      } else if (typeof profile.data.instanceAppendMode === "boolean") {
        await saveInstanceOpenMode(
          profile.data.instanceAppendMode ? "append" : "replace"
        )
      }

      await onLoadProfile(profile.data)
      toast.success(`Activated profile "${profile.name}".`)
    } finally {
      setBusy(false)
    }
  }

  const handleExportSingle = (profile: ProfileRecord) => {
    setMenuOpenId(null)
    exportSingleProfile(profile)
    toast.success(`Exported profile "${profile.name}".`)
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

    setBusy(true)
    try {
      const deleted = await deleteProfileRecord(profile.id)
      if (deleted) {
        if (activeProfileId === profile.id) {
          await saveActiveProfileId(null)
          setActiveProfileIdState(null)
        }
        toast.info(`Deleted profile "${profile.name}".`)
        await refresh()
      } else {
        toast.error("Failed to delete profile.")
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex h-full flex-col space-y-2">
      <ProfilesHeader
        onExportAll={() => {
          void exportProfiles().then((count) => {
            toast.success(`Exported ${count} profile(s).`)
          })
        }}
        onImportFile={handleImportFile}
        onOpenCreate={handleOpenCreate}
        onOpenInfo={infoDialog.onOpen}
        profileCount={profiles.length}
      />

      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto pt-0.5">
        {sortedProfiles.map((profile) => (
          <ProfileCard
            busy={busy}
            isActive={activeProfileId === profile.id}
            isMenuOpen={menuOpenId === profile.id}
            key={profile.id}
            onDelete={(target) => void handleDelete(target)}
            onEdit={handleOpenEdit}
            onExport={handleExportSingle}
            onLoad={(target) => void handleLoadProfile(target)}
            onToggleMenu={() =>
              setMenuOpenId(menuOpenId === profile.id ? null : profile.id)
            }
            profile={profile}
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
