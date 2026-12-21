import {
  Ban,
  ExternalLink,
  Layers,
  Link,
  Lock,
  MoreVertical,
  Play,
  PlusCircle,
  RotateCcw,
  Settings,
  ShieldAlert
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

import {
  Button,
  IconButton,
  Input,
  SegmentedSwitch,
  type SegmentedSwitchOption
} from "../../../ui"
import type { BatchOpenMode } from "../types"

const BATCH_MODE_OPTIONS: SegmentedSwitchOption<BatchOpenMode>[] = [
  {
    value: "normal",
    label: "Normal",
    icon: <ExternalLink className="h-3 w-3" />
  },
  {
    value: "anti-redirect",
    label: "Anti-Redirect",
    icon: <ShieldAlert className="h-3 w-3" />
  },
  {
    value: "freeze",
    label: "Freeze",
    icon: <Lock className="h-3 w-3" />
  }
]

interface BatchControlsBarProps {
  urlCount: number
  batchSize: number
  currentOpenIndex: number
  currentBatch: number
  totalBatches: number
  progress: number
  openMode: BatchOpenMode
  onBatchSizeChange: (nextSize: number) => void
  onOpenAll: () => void
  onOpenNextBatch: () => void
  onResetProgress: () => void
  onModeChange: (mode: BatchOpenMode) => void
  onAddToInstance: () => void
  onCreateInstance: () => void
  onBlockDomains: () => void
  onBlockUrlPaths: () => void
}

export const BatchControlsBar = ({
  urlCount,
  batchSize,
  currentOpenIndex,
  currentBatch,
  totalBatches,
  progress,
  openMode,
  onBatchSizeChange,
  onOpenAll,
  onOpenNextBatch,
  onResetProgress,
  onModeChange,
  onAddToInstance,
  onCreateInstance,
  onBlockDomains,
  onBlockUrlPaths
}: BatchControlsBarProps) => {
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const moreMenuRef = useRef<HTMLDivElement>(null)
  const settingsRef = useRef<HTMLDivElement>(null)

  // Close popovers when clicking outside
  useEffect(() => {
    if (!moreMenuOpen && !settingsOpen) return
    const handleClickOutside = (e: MouseEvent) => {
      if (
        moreMenuOpen &&
        moreMenuRef.current &&
        !moreMenuRef.current.contains(e.target as Node)
      ) {
        setMoreMenuOpen(false)
      }
      if (
        settingsOpen &&
        settingsRef.current &&
        !settingsRef.current.contains(e.target as Node)
      ) {
        setSettingsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [moreMenuOpen, settingsOpen])

  const rangeEnd = Math.min(currentOpenIndex, urlCount)

  return (
    <div className="space-y-2 pt-1 border-t border-slate-100/80">
      <div className="flex items-center gap-2">
        {/* Batch Size Input */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-medium text-slate-500 shrink-0">
            Size:
          </span>
          <Input
            className="w-16 font-mono text-xs text-center px-1 py-1"
            min={1}
            onChange={(event) => {
              const nextBatch = Number.parseInt(event.target.value, 10)
              onBatchSizeChange(
                Number.isNaN(nextBatch) ? 1 : Math.max(1, nextBatch)
              )
            }}
            type="number"
            value={String(batchSize)}
          />
        </div>

        {/* Open All Button */}
        <Button
          className="flex-1 gap-1 bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs font-semibold"
          disabled={urlCount === 0}
          onClick={onOpenAll}
          size="sm">
          <ExternalLink className="h-3.5 w-3.5" />
          <span>ALL</span>
        </Button>

        {/* Open Each Batch Button */}
        <Button
          className="flex-1 gap-1 bg-teal-600 hover:bg-teal-700 text-white shadow-xs font-semibold"
          disabled={urlCount === 0}
          onClick={onOpenNextBatch}
          size="sm">
          <Play className="h-3 w-3 fill-current" />
          <span>EACH</span>
        </Button>

        {/* Reset Progress Button */}
        <IconButton
          disabled={currentOpenIndex === 0}
          onClick={onResetProgress}
          title="Reset batch progress"
          tone="amber"
          variant="ghost">
          <RotateCcw className="h-4 w-4" />
        </IconButton>

        {/* Batch Settings Popover (Between Reset & More Actions) */}
        <div className="relative" ref={settingsRef}>
          <IconButton
            className={
              settingsOpen || openMode !== "normal"
                ? "text-teal-700 bg-teal-50 hover:bg-teal-100"
                : undefined
            }
            onClick={() => setSettingsOpen((prev) => !prev)}
            title="Batch opening settings"
            tone="neutral"
            variant="ghost">
            <Settings className="h-4 w-4" />
          </IconButton>

          {settingsOpen && (
            <div className="absolute right-0 bottom-full mb-1.5 z-30 w-72 rounded-xl border border-slate-200 bg-white p-3 shadow-xl animate-in fade-in zoom-in-95 duration-100 space-y-2.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                <div className="flex items-center gap-1.5">
                  <Settings className="h-3.5 w-3.5 text-teal-600" />
                  <span className="text-xs font-bold text-slate-800">
                    Batch Settings
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-slate-700">
                  Open Mode:
                </label>
                <SegmentedSwitch
                  className="w-full justify-between"
                  onChange={onModeChange}
                  options={BATCH_MODE_OPTIONS}
                  value={openMode}
                />
                <p className="text-[10px] text-slate-400 leading-tight pt-0.5">
                  {openMode === "normal" &&
                    "Standard tab opening without protection."}
                  {openMode === "anti-redirect" &&
                    "Blocks background auto-redirects while permitting user clicks."}
                  {openMode === "freeze" &&
                    "Strictly freezes each opened tab at its destination URL."}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* More Actions Dropdown */}
        <div className="relative" ref={moreMenuRef}>
          <IconButton
            disabled={urlCount === 0}
            onClick={() => setMoreMenuOpen((prev) => !prev)}
            title="More actions for current URLs"
            tone="neutral"
            variant="ghost">
            <MoreVertical className="h-4 w-4" />
          </IconButton>

          {moreMenuOpen && (
            <div className="absolute right-0 bottom-full mb-1.5 z-30 w-56 rounded-xl border border-slate-200 bg-white p-1 shadow-xl animate-in fade-in zoom-in-95 duration-100">
              <button
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-700 transition hover:bg-teal-50 hover:text-teal-800 cursor-pointer"
                onClick={() => {
                  setMoreMenuOpen(false)
                  onAddToInstance()
                }}
                type="button">
                <Layers className="h-4 w-4 text-teal-600 shrink-0" />
                <span>Add to instance</span>
              </button>

              <button
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-slate-700 transition hover:bg-teal-50 hover:text-teal-800 cursor-pointer"
                onClick={() => {
                  setMoreMenuOpen(false)
                  onCreateInstance()
                }}
                type="button">
                <PlusCircle className="h-4 w-4 text-teal-600 shrink-0" />
                <span>Create new instance</span>
              </button>

              <div className="my-1 border-t border-slate-100" />

              <button
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-rose-600 transition hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                onClick={() => {
                  setMoreMenuOpen(false)
                  onBlockDomains()
                }}
                type="button">
                <Ban className="h-4 w-4 text-rose-500 shrink-0" />
                <span>Block domains</span>
              </button>

              <button
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-rose-600 transition hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                onClick={() => {
                  setMoreMenuOpen(false)
                  onBlockUrlPaths()
                }}
                type="button">
                <Link className="h-4 w-4 text-rose-500 shrink-0" />
                <span>Block URL paths</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Visual Progress Bar and Stats */}
      {urlCount > 0 && (
        <div className="space-y-1 pt-0.5">
          <div className="flex items-center justify-between text-[11px] text-slate-500">
            <span>
              {currentOpenIndex > 0 ? (
                <>
                  Opened{" "}
                  <strong className="text-slate-700">
                    batch {Math.min(currentBatch - 1, totalBatches)}
                  </strong>{" "}
                  of {totalBatches} ({rangeEnd}/{urlCount})
                </>
              ) : (
                <>Ready ({urlCount} total URLs)</>
              )}
            </span>
            <span className="font-mono font-medium text-slate-600">
              {Math.round(progress)}%
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-teal-500 transition-all duration-300 ease-out"
              style={{
                width: `${Math.min(100, Math.max(0, progress))}%`
              }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
