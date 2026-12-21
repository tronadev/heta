import { Eye, Pin, PinOff } from "lucide-react"

interface UrlPreviewBoxProps {
  previewUrl: string
  isPinned: boolean
  onTogglePin: () => void
}

export const UrlPreviewBox = ({
  previewUrl,
  isPinned,
  onTogglePin
}: UrlPreviewBoxProps) => {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
        <div className="flex items-center gap-1.5">
          <Eye className="h-3.5 w-3.5 text-teal-600" />
          <span>Preview</span>
        </div>
        <button
          className={`flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium transition ${
            isPinned
              ? "text-teal-700 hover:bg-teal-50 hover:text-teal-800"
              : "text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          }`}
          onClick={onTogglePin}
          title={
            isPinned ? "Unpin preview from bottom" : "Pin preview to bottom"
          }
          type="button">
          {isPinned ? (
            <>
              <PinOff className="h-3 w-3 text-teal-600" />
              <span>Unpin</span>
            </>
          ) : (
            <>
              <Pin className="h-3 w-3 text-slate-500" />
              <span>Pin to bottom</span>
            </>
          )}
        </button>
      </div>
      <div className="max-h-[56px] min-h-[38px] overflow-y-auto break-all rounded-lg border border-slate-200 bg-slate-50 p-2 font-mono text-[11px] leading-relaxed text-slate-800 shadow-2xs select-all">
        {previewUrl || (
          <span className="italic text-slate-400">No preview available</span>
        )}
      </div>
    </div>
  )
}
