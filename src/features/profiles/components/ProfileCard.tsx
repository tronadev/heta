import {
  Check,
  Download,
  Edit2,
  FolderOpen,
  MoreVertical,
  Trash2
} from "lucide-react"

import {
  formatDateTime,
  type ProfileData,
  type ProfileRecord
} from "../../../core"
import { Badge, IconButton } from "../../../ui"

const getProfileScopes = (data: ProfileData): string[] => {
  const list: string[] = []
  if (
    data.batchUrl &&
    (data.batchUrl.urlPattern || data.batchUrl.generatedUrls?.length > 0)
  ) {
    list.push("Batch Links")
  }
  if (data.exportFormat) {
    list.push("URL Extractor")
  }
  if (Array.isArray(data.blockedDomains) && data.blockedDomains.length > 0) {
    list.push(`Block Site (${data.blockedDomains.length})`)
  }
  if (Array.isArray(data.redirectRules) && data.redirectRules.length > 0) {
    list.push(`Redirect Rules (${data.redirectRules.length})`)
  }
  if (Array.isArray(data.instances) && data.instances.length > 0) {
    list.push(`Instances (${data.instances.length})`)
  }
  return list.length > 0 ? list : ["Default Settings"]
}

interface ProfileCardProps {
  profile: ProfileRecord
  isActive: boolean
  isMenuOpen: boolean
  busy: boolean
  onLoad: (profile: ProfileRecord) => void
  onToggleMenu: () => void
  onEdit: (profile: ProfileRecord) => void
  onExport: (profile: ProfileRecord) => void
  onDelete: (profile: ProfileRecord) => void
}

export const ProfileCard = ({
  profile,
  isActive,
  isMenuOpen,
  busy,
  onLoad,
  onToggleMenu,
  onEdit,
  onExport,
  onDelete
}: ProfileCardProps) => {
  const scopes = getProfileScopes(profile.data)

  return (
    <div
      className={`relative rounded-lg border px-2.5 py-2 shadow-2xs transition ${
        isActive
          ? "border-teal-500 bg-teal-50/80 shadow-xs ring-1 ring-teal-500/20"
          : "border-slate-200/80 bg-white hover:border-teal-200 hover:shadow-xs"
      }`}>
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-xs font-bold leading-tight text-slate-800">
              {profile.name}
            </span>

            <Badge
              className="h-4 cursor-help bg-slate-100/90 px-1.5 py-0 font-mono text-[9.5px] text-slate-600 transition hover:bg-teal-100 hover:text-teal-800"
              title={`Included Scopes:\n• ${scopes.join("\n• ")}`}>
              {scopes.length} {scopes.length === 1 ? "scope" : "scopes"}
            </Badge>
          </div>

          {profile.description ? (
            <p className="mt-0.5 truncate text-[11px] leading-tight text-slate-600">
              {profile.description}
            </p>
          ) : null}

          <p className="mt-0.5 truncate text-[10px] leading-tight text-slate-400">
            Modified: {formatDateTime(profile.modifiedAt)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <IconButton
            disabled={busy}
            onClick={() => onLoad(profile)}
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
              className="border border-transparent text-slate-400 hover:border-slate-200 hover:bg-slate-50 hover:text-slate-700"
              onClick={(e) => {
                e.stopPropagation()
                onToggleMenu()
              }}
              size="sm"
              title="More options"
              tone="neutral"
              variant="ghost">
              <MoreVertical className="h-4 w-4" />
            </IconButton>

            {isMenuOpen ? (
              <div
                className="absolute right-0 top-full z-30 mt-1 w-32 rounded-lg border border-slate-200 bg-white py-1 shadow-lg animate-pop-in"
                onClick={(e) => e.stopPropagation()}>
                <button
                  className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50"
                  onClick={() => onEdit(profile)}
                  type="button">
                  <Edit2 className="h-3 w-3 text-slate-500" />
                  <span>Edit</span>
                </button>
                <button
                  className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-slate-700 transition hover:bg-slate-50"
                  onClick={() => onExport(profile)}
                  type="button">
                  <Download className="h-3 w-3 text-slate-500" />
                  <span>Export</span>
                </button>
                <button
                  className="flex w-full cursor-pointer items-center gap-2 px-2.5 py-1.5 text-left text-xs text-rose-600 transition hover:bg-rose-50"
                  onClick={() => onDelete(profile)}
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
}
