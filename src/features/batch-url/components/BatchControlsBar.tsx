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

import { useTranslation } from "../../../core/i18n/react"
import {
  Button,
  IconButton,
  Input,
  SegmentedSwitch,
  type SegmentedSwitchOption
} from "../../../ui"
import type { BatchOpenMode } from "../types"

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
  const { t } = useTranslation()
  const [moreMenuOpen, setMoreMenuOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const moreMenuRef = useRef<HTMLDivElement>(null)
  const settingsRef = useRef<HTMLDivElement>(null)

  const batchModeOptions: SegmentedSwitchOption<BatchOpenMode>[] = [
    {
      value: "normal",
      label: t("batchUrl.controls.modes.normal"),
      icon: <ExternalLink className="h-3 w-3" />
    },
    {
      value: "anti-redirect",
      label: t("batchUrl.controls.modes.antiRedirect"),
      icon: <ShieldAlert className="h-3 w-3" />
    },
    {
      value: "freeze",
      label: t("batchUrl.controls.modes.freeze"),
      icon: <Lock className="h-3 w-3" />
    }
  ]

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
    <div className="space-y-2 border-t border-heta-border pt-2">
      <div className="flex items-center gap-2">
        {/* Batch Size Input */}
        <div className="flex items-center gap-1.5">
          <span className="shrink-0 text-[11px] font-medium text-heta-muted">
            {t("batchUrl.controls.sizeLabel")}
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
          className="flex-1 gap-1 bg-emerald-600 font-semibold text-white hover:bg-emerald-700"
          disabled={urlCount === 0}
          onClick={onOpenAll}
          size="sm">
          <ExternalLink className="h-3.5 w-3.5" />
          <span>{t("batchUrl.controls.openAll")}</span>
        </Button>

        {/* Open Each Batch Button */}
        <Button
          className="flex-1 gap-1 font-semibold"
          disabled={urlCount === 0}
          onClick={onOpenNextBatch}
          size="sm">
          <Play className="h-3 w-3 fill-current" />
          <span>{t("batchUrl.controls.openEach")}</span>
        </Button>

        {/* Reset Progress Button */}
        <IconButton
          disabled={currentOpenIndex === 0}
          onClick={onResetProgress}
          title={t("batchUrl.controls.resetProgress")}
          tone="amber"
          variant="ghost">
          <RotateCcw className="h-4 w-4" />
        </IconButton>

        {/* Batch Settings Popover (Between Reset & More Actions) */}
        <div className="relative" ref={settingsRef}>
          <IconButton
            className={
              settingsOpen || openMode !== "normal"
                ? "bg-heta-primary-soft text-heta-accent hover:bg-heta-primary-soft"
                : undefined
            }
            onClick={() => setSettingsOpen((prev) => !prev)}
            title={t("batchUrl.controls.settingsButtonTitle")}
            tone="neutral"
            variant="ghost">
            <Settings className="h-4 w-4" />
          </IconButton>

          {settingsOpen && (
            <div className="absolute right-0 bottom-full z-30 mb-1.5 w-72 space-y-2.5 rounded-xl border border-heta-border bg-heta-surface p-3 shadow-lg animate-pop-in dark:shadow-black/50">
              <div className="flex items-center justify-between border-b border-heta-border-subtle pb-1.5">
                <div className="flex items-center gap-1.5">
                  <Settings className="h-3.5 w-3.5 text-heta-accent" />
                  <span className="text-xs font-bold text-heta-text">
                    {t("batchUrl.controls.settingsTitle")}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold text-heta-text-secondary">
                  {t("batchUrl.controls.openModeLabel")}
                </label>
                <SegmentedSwitch
                  className="w-full justify-between"
                  onChange={onModeChange}
                  options={batchModeOptions}
                  value={openMode}
                />
                <p className="pt-0.5 text-[10px] leading-tight text-heta-muted">
                  {openMode === "normal" &&
                    t("batchUrl.controls.modeDescriptions.normal")}
                  {openMode === "anti-redirect" &&
                    t("batchUrl.controls.modeDescriptions.antiRedirect")}
                  {openMode === "freeze" &&
                    t("batchUrl.controls.modeDescriptions.freeze")}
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
            title={t("batchUrl.controls.moreActionsTitle")}
            tone="neutral"
            variant="ghost">
            <MoreVertical className="h-4 w-4" />
          </IconButton>

          {moreMenuOpen && (
            <div className="absolute right-0 bottom-full z-30 mb-1.5 w-56 rounded-xl border border-heta-border bg-heta-surface p-1 shadow-lg animate-pop-in dark:shadow-black/50">
              <button
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-heta-text-secondary transition hover:bg-heta-primary-soft hover:text-heta-accent"
                onClick={() => {
                  setMoreMenuOpen(false)
                  onAddToInstance()
                }}
                type="button">
                <Layers className="h-4 w-4 shrink-0 text-heta-accent" />
                <span>{t("batchUrl.controls.addToInstance")}</span>
              </button>

              <button
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-heta-text-secondary transition hover:bg-heta-primary-soft hover:text-heta-accent"
                onClick={() => {
                  setMoreMenuOpen(false)
                  onCreateInstance()
                }}
                type="button">
                <PlusCircle className="h-4 w-4 shrink-0 text-heta-accent" />
                <span>{t("batchUrl.controls.createInstance")}</span>
              </button>

              <div className="my-1 border-t border-heta-border-subtle" />

              <button
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-rose-600 transition hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                onClick={() => {
                  setMoreMenuOpen(false)
                  onBlockDomains()
                }}
                type="button">
                <Ban className="h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
                <span>{t("batchUrl.controls.blockDomains")}</span>
              </button>

              <button
                className="flex w-full cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs text-rose-600 transition hover:bg-rose-50 hover:text-rose-700 dark:text-rose-400 dark:hover:bg-rose-500/15 dark:hover:text-rose-300"
                onClick={() => {
                  setMoreMenuOpen(false)
                  onBlockUrlPaths()
                }}
                type="button">
                <Link className="h-4 w-4 shrink-0 text-rose-500 dark:text-rose-400" />
                <span>{t("batchUrl.controls.blockUrlPaths")}</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Visual Progress Bar and Stats */}
      {urlCount > 0 && (
        <div className="space-y-1 pt-0.5">
          <div className="flex items-center justify-between text-[11px] text-heta-muted">
            <span>
              {currentOpenIndex > 0
                ? t("batchUrl.controls.openedProgress", {
                    batch: Math.min(currentBatch - 1, totalBatches),
                    totalBatches,
                    opened: rangeEnd,
                    total: urlCount
                  })
                : t("batchUrl.controls.readyProgress", { count: urlCount })}
            </span>
            <span className="font-mono font-medium text-heta-text-secondary">
              {Math.round(progress)}%
            </span>
          </div>

          <div className="h-1.5 w-full overflow-hidden rounded-full bg-heta-surface-subtle">
            <div
              className="h-full rounded-full bg-heta-primary transition-all duration-300 ease-out"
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
