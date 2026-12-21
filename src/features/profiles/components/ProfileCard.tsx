import {
  Check,
  Download,
  Edit2,
  FolderOpen,
  MoreVertical,
  Save,
  Trash2
} from "lucide-react"

import { formatDateTime, type ProfileRecord } from "../../../core"
import { Badge, cn, IconButton } from "../../../ui"
import { getIncludedProfileScopes } from "../profileScopes"

export interface ProfileCardStatus {
  isActive: boolean
  isMenuOpen: boolean
  busy: boolean
  openUpward?: boolean
}

export interface ProfileCardActions {
  onLoad: (profile: ProfileRecord) => void
  onSaveSnapshot: (profile: ProfileRecord) => void
  onToggleMenu: () => void
  onEdit: (profile: ProfileRecord) => void
  onExport: (profile: ProfileRecord) => void
  onDelete: (profile: ProfileRecord) => void
}

interface ProfileCardProps {
  profile: ProfileRecord
  status: ProfileCardStatus
  actions: ProfileCardActions
}

export const ProfileCard = ({ profile, status, actions }: ProfileCardProps) => {
  const { isActive, isMenuOpen, busy, openUpward = false } = status
  const includedScopes = getIncludedProfileScopes(profile.data)
  const scopeSummaries = includedScopes.map((def) =>
    def.formatSummary(profile.data)
  )

  return (
    <div
      className={cn(
        "relative rounded-lg border px-2.5 py-2 transition",
        isActive
          ? "border-teal-500 bg-heta-primary-soft"
          : "border-heta-border bg-heta-surface hover:border-teal-500/40"
      )}>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-xs font-bold leading-tight text-heta-text">
              {profile.name}
            </span>

            <Badge
              className="h-4 cursor-help whitespace-nowrap px-1.5 py-0 font-mono text-[9.5px] transition hover:bg-teal-100 hover:text-teal-800 dark:hover:bg-teal-500/20 dark:hover:text-teal-300"
              title={
                scopeSummaries.length > 0
                  ? `Included Scopes:\n• ${scopeSummaries.join("\n• ")}`
                  : "No scopes included"
              }>
              {includedScopes.length}{" "}
              {includedScopes.length === 1 ? "scope" : "scopes"}
            </Badge>
          </div>

          {profile.description ? (
            <p className="mt-0.5 truncate text-[11px] leading-tight text-heta-text-secondary">
              {profile.description}
            </p>
          ) : null}

          <p className="mt-0.5 truncate text-[10px] leading-tight text-heta-muted">
            Modified: {formatDateTime(profile.modifiedAt)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <IconButton
            aria-label={`Save current state to ${profile.name}`}
            disabled={busy}
            onClick={() => actions.onSaveSnapshot(profile)}
            size="sm"
            title="Save current workspace to this profile"
            tone="neutral"
            variant="outline">
            <Save className="h-4 w-4" />
          </IconButton>

          <IconButton
            aria-label={
              isActive
                ? `Re-apply active profile ${profile.name}`
                : `Load profile ${profile.name}`
            }
            disabled={busy}
            onClick={() => actions.onLoad(profile)}
            size="sm"
            title={
              isActive
                ? "Active profile (click to re-apply)"
                : "Load / Activate this profile"
            }
            tone="teal"
            variant={isActive ? "solid" : "outline"}>
            {isActive ? (
              <Check className="h-4 w-4 stroke-[2.5]" />
            ) : (
              <FolderOpen className="h-4 w-4" />
            )}
          </IconButton>

          <div className="relative">
            <IconButton
              aria-label={`More options for ${profile.name}`}
              onClick={(e) => {
                e.stopPropagation()
                actions.onToggleMenu()
              }}
              size="sm"
              title="More options"
              tone="neutral"
              variant="ghost">
              <MoreVertical className="h-4 w-4" />
            </IconButton>

            {isMenuOpen ? (
              <div
                className={cn(
                  "animate-pop-in absolute right-0 z-30 w-32 rounded-lg border border-heta-border bg-heta-surface py-1 shadow-lg dark:shadow-black/50",
                  openUpward ? "bottom-full mb-1" : "top-full mt-1"
                )}
                onClick={(e) => e.stopPropagation()}>
                <button
                  className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text"
                  onClick={() => actions.onEdit(profile)}
                  type="button">
                  <Edit2 className="h-3 w-3 text-heta-muted" />
                  <span>Edit</span>
                </button>
                <button
                  className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-heta-text-secondary transition hover:bg-heta-surface-subtle hover:text-heta-text"
                  onClick={() => actions.onExport(profile)}
                  type="button">
                  <Download className="h-3 w-3 text-heta-muted" />
                  <span>Export</span>
                </button>
                <button
                  className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-rose-600 transition hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/15"
                  onClick={() => actions.onDelete(profile)}
                  type="button">
                  <Trash2 className="h-3 w-3 text-rose-500 dark:text-rose-400" />
                  <span>Delete</span>
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
