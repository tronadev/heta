import {
  Check,
  Download,
  Edit2,
  FolderOpen,
  HelpCircle,
  MoreVertical,
  Plus,
  Save,
  Trash2,
  Upload,
  UserRound
} from "lucide-react"
import { useEffect, useMemo, useRef, useState } from "react"

import {
  formatDateTime,
  getActiveProfileId,
  getInstanceAppendMode,
  getInstances,
  saveActiveProfileId,
  saveInstanceAppendMode,
  saveInstances,
  type PersistedCurrentState,
  type ProfileData,
  type ProfileRecord
} from "../../core"
import { Badge, Button, Card, useDialog, useToast } from "../../ui"
import {
  ProfileFormDialog,
  type ProfileFormData
} from "./components/ProfileFormDialog"
import { ProfileInfoDialog } from "./components/ProfileInfoDialog"
import {
  createProfile,
  deleteProfileRecord,
  exportProfiles,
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
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [selectedProfile, setSelectedProfile] = useState<ProfileRecord | null>(
    null
  )
  const [busy, setBusy] = useState(false)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const toast = useToast()
  const formDialog = useDialog()
  const infoDialog = useDialog()

  const refresh = async () => {
    const loadedProfiles = await loadProfiles()
    setProfiles(loadedProfiles)
    const active = await getActiveProfileId()
    setActiveProfileIdState(active)
  }

  useEffect(() => {
    void refresh()
  }, [])

  // Close dropdown menu when clicking outside
  useEffect(() => {
    const handleDocumentClick = () => {
      if (menuOpenId) setMenuOpenId(null)
    }
    document.addEventListener("click", handleDocumentClick)
    return () => {
      document.removeEventListener("click", handleDocumentClick)
    }
  }, [menuOpenId])

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? null,
    [profiles, activeProfileId]
  )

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
    const instances = await getInstances()
    const appendMode = await getInstanceAppendMode()

    if (formData.id) {
      // Edit mode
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
      // Create mode with selective scopes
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
        dataToSave.instanceAppendMode = appendMode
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

  const handleSaveCurrentToActive = async () => {
    if (!activeProfileId) {
      toast.error("No active profile selected.")
      return
    }

    const target = profiles.find((profile) => profile.id === activeProfileId)
    if (!target) {
      toast.error("Active profile not found.")
      return
    }

    const instances = await getInstances()
    const appendMode = await getInstanceAppendMode()

    const updated: ProfileRecord = {
      ...target,
      modifiedAt: new Date().toISOString(),
      data: {
        ...target.data,
        batchUrl: currentState.batchUrl,
        exportFormat: currentState.exportFormat,
        blockedDomains: currentState.blockedDomains,
        redirectRules: currentState.redirectRules,
        instances,
        instanceAppendMode: appendMode
      }
    }

    const saved = await saveProfileRecord(updated)
    if (!saved) {
      toast.error("Failed to update active profile.")
      return
    }

    toast.success(`Saved current settings to "${target.name}".`)
    await refresh()
  }

  const handleLoadProfile = async (profile: ProfileRecord) => {
    setBusy(true)
    try {
      await saveActiveProfileId(profile.id)
      setActiveProfileIdState(profile.id)

      if (profile.data.instances) {
        await saveInstances(profile.data.instances)
      }

      if (typeof profile.data.instanceAppendMode === "boolean") {
        await saveInstanceAppendMode(profile.data.instanceAppendMode)
      }

      await onLoadProfile(profile.data)
      toast.success(`Activated profile "${profile.name}".`)
    } finally {
      setBusy(false)
    }
  }

  const handleDelete = async (profile: ProfileRecord) => {
    setMenuOpenId(null)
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
    <Card className="flex h-full flex-col p-3 space-y-2.5">
      {/* Header Toolbar */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold text-slate-800 shrink-0">
            Profile Manager
          </h2>

          {/* Capsule Badge */}
          <div className="inline-flex items-center overflow-hidden rounded-full border border-slate-200 bg-slate-50 text-[11px] font-mono shadow-2xs">
            <span className="bg-teal-100/90 px-2 py-0.5 font-bold text-teal-800">
              {profiles.length} {profiles.length === 1 ? "profile" : "profiles"}
            </span>
          </div>
        </div>

        {/* Top-right action icons toolbar */}
        <div className="flex items-center gap-1.5 ml-auto">
          {/* Info Dialog Button */}
          <Button
            className="h-8 w-8 p-0 text-sky-600 bg-sky-50 hover:bg-sky-100 hover:text-sky-700"
            onClick={infoDialog.onOpen}
            size="sm"
            title="About Profile Manager feature"
            type="button"
            variant="secondary">
            <HelpCircle className="h-4 w-4" />
          </Button>

          {/* Save to Active Profile Button (Enabled if active profile exists) */}
          {activeProfile ? (
            <Button
              className="h-8 w-8 p-0 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 hover:text-emerald-800"
              onClick={() => {
                void handleSaveCurrentToActive()
              }}
              size="sm"
              title={`Save current state to active profile "${activeProfile.name}"`}
              type="button"
              variant="secondary">
              <Save className="h-4 w-4 text-emerald-600" />
            </Button>
          ) : null}

          {/* Export JSON Button */}
          <Button
            className="h-8 w-8 p-0 text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100"
            onClick={() => {
              void exportProfiles().then((count) => {
                toast.success(`Exported ${count} profile(s).`)
              })
            }}
            size="sm"
            title="Export profiles to JSON"
            type="button"
            variant="secondary">
            <Download className="h-4 w-4 text-slate-600" />
          </Button>

          {/* Import JSON Button */}
          <Button
            className="h-8 w-8 p-0 text-slate-600 bg-slate-50 border border-slate-200 hover:bg-slate-100"
            onClick={() => fileInputRef.current?.click()}
            size="sm"
            title="Import profiles from JSON"
            type="button"
            variant="secondary">
            <Upload className="h-4 w-4 text-slate-600" />
          </Button>

          {/* Hidden File Input */}
          <input
            accept="application/json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (!file) return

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
                .finally(() => {
                  if (event.target) event.target.value = ""
                })
            }}
            ref={fileInputRef}
            type="file"
          />

          {/* Create Button */}
          <Button
            className="h-8 px-2.5 gap-1 bg-teal-600 hover:bg-teal-700 text-white font-semibold shadow-xs"
            onClick={handleOpenCreate}
            size="sm"
            type="button">
            <Plus className="h-3.5 w-3.5" />
            <span>Create</span>
          </Button>
        </div>
      </div>

      {/* Main Expandable Profiles List (Takes full available height) */}
      <div className="flex-1 min-h-0 overflow-y-auto rounded-xl border border-[var(--heta-border)] bg-white/80 p-1.5 space-y-1.5">
        {profiles.map((profile) => {
          const isActive = activeProfileId === profile.id
          const isMenuOpen = menuOpenId === profile.id

          return (
            <div
              className={`relative rounded-lg border px-2.5 py-2 transition shadow-2xs ${
                isActive
                  ? "border-teal-400 bg-teal-50/70 hover:border-teal-500"
                  : "border-slate-200/80 bg-white hover:border-teal-200 hover:shadow-xs"
              }`}
              key={profile.id}>
              <div className="flex items-center justify-between gap-2">
                {/* Left info: Name + Active Badge + Description / Timestamp */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate font-bold text-slate-800 text-xs leading-tight">
                      {profile.name}
                    </span>
                    {isActive ? (
                      <Badge className="bg-teal-600 text-white text-[9.5px] px-1.5 py-0 h-4 font-bold">
                        Active
                      </Badge>
                    ) : null}
                  </div>

                  {profile.description ? (
                    <p className="truncate text-[11px] text-slate-600 leading-tight mt-0.5">
                      {profile.description}
                    </p>
                  ) : null}

                  <p className="truncate text-[10px] text-slate-400 leading-tight mt-0.5">
                    Modified: {formatDateTime(profile.modifiedAt)}
                  </p>
                </div>

                {/* Right Action Toolbar: Load / Activate + More Menu */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {/* Load / Activate Button */}
                  <button
                    className={`flex h-7.5 w-7.5 items-center justify-center rounded-lg border transition cursor-pointer disabled:opacity-50 ${
                      isActive
                        ? "bg-teal-600 text-white border-teal-600"
                        : "bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100 hover:text-teal-800"
                    }`}
                    disabled={busy}
                    onClick={() => {
                      void handleLoadProfile(profile)
                    }}
                    title={
                      isActive
                        ? "Profile is active"
                        : "Load / Activate this profile"
                    }
                    type="button">
                    {isActive ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <FolderOpen className="h-4 w-4" />
                    )}
                  </button>

                  {/* More Options Dropdown Trigger */}
                  <div className="relative">
                    <button
                      className="flex h-7.5 w-7.5 items-center justify-center rounded-lg text-slate-400 border border-transparent transition hover:border-slate-200 hover:bg-slate-50 hover:text-slate-700 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation()
                        setMenuOpenId(isMenuOpen ? null : profile.id)
                      }}
                      title="More options"
                      type="button">
                      <MoreVertical className="h-4 w-4" />
                    </button>

                    {/* Compact Dropdown Menu */}
                    {isMenuOpen ? (
                      <div
                        className="absolute right-0 top-full mt-1 z-30 w-28 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
                        onClick={(e) => e.stopPropagation()}>
                        <button
                          className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50"
                          onClick={() => handleOpenEdit(profile)}
                          type="button">
                          <Edit2 className="h-3 w-3 text-slate-500" />
                          <span>Edit</span>
                        </button>
                        <button
                          className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs text-rose-600 transition hover:bg-rose-50"
                          onClick={() => void handleDelete(profile)}
                          type="button">
                          <Trash2 className="h-3 w-3 text-rose-500" />
                          <span>Delete</span>
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          )
        })}

        {profiles.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-10 text-center text-xs text-slate-400">
            <UserRound className="h-8 w-8 mb-1.5 text-slate-300" />
            <p>No profiles available.</p>
            <p className="text-[11px] text-slate-400">
              Click <strong>+ Create</strong> or <strong>Import</strong> to get
              started.
            </p>
          </div>
        ) : null}
      </div>

      {/* Info Dialog */}
      <ProfileInfoDialog onClose={infoDialog.onClose} open={infoDialog.open} />

      {/* Unified Profile Form Dialog (Create / Edit with selective scopes) */}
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
    </Card>
  )
}
