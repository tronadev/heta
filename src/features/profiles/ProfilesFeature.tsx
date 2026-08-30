import { useEffect, useRef, useState } from "react"

import {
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
import { Badge, Button, Input, Section, Textarea, useToast } from "../../ui"
import {
  createProfile,
  deleteProfileRecord,
  exportProfiles,
  importProfilesFromJson,
  loadProfiles,
  saveProfileRecord,
  validateProfileName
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
  const [activeProfileId, setActiveProfileIdState] = useState<string | null>(null)
  const [newName, setNewName] = useState("")
  const [newDescription, setNewDescription] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  const toast = useToast()

  const refresh = async () => {
    const loadedProfiles = await loadProfiles()
    setProfiles(loadedProfiles)
    const active = await getActiveProfileId()
    setActiveProfileIdState(active)
  }

  useEffect(() => {
    void refresh()
  }, [])

  const handleCreate = async () => {
    const validation = validateProfileName(newName, profiles)
    if (!validation.valid) {
      toast.error(validation.error ?? "Invalid profile name.")
      return
    }

    const instances = await getInstances()
    const appendMode = await getInstanceAppendMode()

    const profile = createProfile(newName, newDescription, {
      ...currentState,
      instances,
      instanceAppendMode: appendMode
    })

    const saved = await saveProfileRecord(profile)
    if (!saved) {
      toast.error("Failed to create profile.")
      return
    }

    await saveActiveProfileId(profile.id)
    setActiveProfileIdState(profile.id)
    setNewName("")
    setNewDescription("")
    toast.success("Profile created and activated.")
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
        ...currentState,
        instances,
        instanceAppendMode: appendMode
      }
    }

    const saved = await saveProfileRecord(updated)
    if (!saved) {
      toast.error("Failed to update active profile.")
      return
    }

    toast.success("Saved current state to active profile.")
    await refresh()
  }

  const handleLoadProfile = async (profile: ProfileRecord) => {
    await saveActiveProfileId(profile.id)
    setActiveProfileIdState(profile.id)

    if (profile.data.instances) {
      await saveInstances(profile.data.instances)
    }

    if (typeof profile.data.instanceAppendMode === "boolean") {
      await saveInstanceAppendMode(profile.data.instanceAppendMode)
    }

    await onLoadProfile(profile.data)
    toast.success(`Loaded profile: ${profile.name}`)
  }

  return (
    <Section
      actions={<Badge>{profiles.length} profiles</Badge>}
      description="Snapshot and restore tool states, block/redirect rules and instances."
      title="Profile Manager">
      <div className="grid grid-cols-1 gap-2">
        <div className="grid grid-cols-1 gap-2">
          <Input
            onChange={(event) => setNewName(event.target.value)}
            placeholder="Profile name"
            value={newName}
          />
          <Textarea
            onChange={(event) => setNewDescription(event.target.value)}
            placeholder="Description (optional)"
            rows={2}
            value={newDescription}
          />
          <div className="flex flex-wrap gap-2">
            <Button
              onClick={() => {
                void handleCreate()
              }}
              size="sm"
              variant="secondary">
              Create Profile
            </Button>
            <Button
              onClick={() => {
                void handleSaveCurrentToActive()
              }}
              size="sm"
              variant="ghost">
              Save to Active
            </Button>
            <Button
              onClick={() => {
                void exportProfiles().then((count) => {
                  toast.success(`Exported ${count} profile(s).`)
                })
              }}
              size="sm"
              variant="ghost">
              Export JSON
            </Button>
            <Button
              onClick={() => fileInputRef.current?.click()}
              size="sm"
              variant="ghost">
              Import JSON
            </Button>
          </div>
          <input
            accept="application/json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0]
              if (!file) {
                return
              }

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
            }}
            ref={fileInputRef}
            type="file"
          />
        </div>

        <div className="max-h-[220px] space-y-2 overflow-auto rounded-lg border border-[var(--heta-border)] bg-white/70 p-2 text-xs">
          {profiles.map((profile) => (
            <div
              className={`rounded-lg border p-2 ${
                activeProfileId === profile.id
                  ? "border-teal-400 bg-teal-50"
                  : "border-slate-200 bg-white"
              }`}
              key={profile.id}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-700">{profile.name}</p>
                  <p className="truncate text-slate-500">{profile.description || "No description"}</p>
                </div>
                {activeProfileId === profile.id ? (
                  <Badge className="bg-teal-100 text-teal-700">Active</Badge>
                ) : null}
              </div>

              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  onClick={() => {
                    void handleLoadProfile(profile)
                  }}
                  size="sm">
                  Load
                </Button>
                <Button
                  onClick={() => {
                    void deleteProfileRecord(profile.id)
                      .then(async () => {
                        if (activeProfileId === profile.id) {
                          await saveActiveProfileId(null)
                          setActiveProfileIdState(null)
                        }
                        toast.info("Profile deleted.")
                        await refresh()
                      })
                      .catch(() => {
                        toast.error("Failed to delete profile.")
                      })
                  }}
                  size="sm"
                  variant="danger">
                  Delete
                </Button>
              </div>
            </div>
          ))}

          {profiles.length === 0 ? (
            <p className="text-slate-500">No profile available.</p>
          ) : null}
        </div>
      </div>
    </Section>
  )
}
