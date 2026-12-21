import {
  ExternalLink,
  HelpCircle,
  Lock,
  Plus,
  RefreshCw,
  ShieldAlert,
  Snowflake,
  Trash2,
  Unlock
} from "lucide-react"
import { useCallback, useEffect, useState } from "react"

import {
  clearPendingProtectedUrl,
  getActiveTab,
  getPendingProtectedUrl,
  type FreezeEntry,
  type FreezeMode
} from "../../core"
import {
  Badge,
  Button,
  EmptyState,
  IconButton,
  useConfirm,
  useToast
} from "../../ui"
import { FreezeTabInfoDialog } from "./components/FreezeTabInfoDialog"
import { OpenProtectedTabDialog } from "./components/OpenProtectedTabDialog"
import {
  disableTabFreeze,
  getFreezeEntries,
  getTabFreezeEntry,
  toggleTabFreeze
} from "./freezeTabService"

export const FreezeTabFeature = () => {
  const [activeTabInfo, setActiveTabInfo] = useState<{
    id: number
    url: string
    title: string
  } | null>(null)
  const [activeTabEntry, setActiveTabEntry] = useState<FreezeEntry | null>(null)
  const [allEntries, setAllEntries] = useState<FreezeEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [infoDialogOpen, setInfoDialogOpen] = useState(false)
  const [openTabDialogOpen, setOpenTabDialogOpen] = useState(false)
  const [dialogInitialUrl, setDialogInitialUrl] = useState("")
  const toast = useToast()
  const confirm = useConfirm()

  const refreshData = useCallback(async () => {
    try {
      const tab = await getActiveTab()
      if (tab?.id && tab.url && tab.url.startsWith("http")) {
        setActiveTabInfo({
          id: tab.id,
          url: tab.url,
          title: tab.title || tab.url
        })
        const entry = await getTabFreezeEntry(tab.id)
        setActiveTabEntry(entry)
      } else {
        setActiveTabInfo(null)
        setActiveTabEntry(null)
      }

      const entries = await getFreezeEntries()
      setAllEntries(entries)

      const pendingUrl = await getPendingProtectedUrl()
      if (pendingUrl) {
        setDialogInitialUrl(pendingUrl)
        setOpenTabDialogOpen(true)
        await clearPendingProtectedUrl()
      }
    } catch (error) {
      console.error("Failed to load freeze tab data", error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void refreshData()
  }, [refreshData])

  const handleToggleMode = async (mode: FreezeMode) => {
    if (!activeTabInfo) {
      toast.error("Cannot freeze non-web pages")
      return
    }

    try {
      const { active, entry } = await toggleTabFreeze(
        activeTabInfo.id,
        activeTabInfo.url,
        activeTabInfo.title,
        mode
      )

      setActiveTabEntry(entry)
      await refreshData()

      if (active && entry) {
        toast.success(
          mode === "freeze"
            ? "Tab locked! All navigations are frozen."
            : "Anti-Redirect enabled! Auto-redirects will be blocked."
        )
      } else {
        toast.info("Tab unlocked.")
      }
    } catch {
      toast.error("Failed to update freeze state")
    }
  }

  const handleUnlockTab = async (tabId: number) => {
    const target = allEntries.find((e) => e.tabId === tabId)
    const ok = await confirm({
      title: "Unlock protected tab?",
      description: `Disable protection for "${target?.title || "this tab"}"?`,
      confirmLabel: "Unlock Tab",
      variant: "warning",
      defaultFocus: "confirm"
    })
    if (!ok) return

    try {
      await disableTabFreeze(tabId)
      await refreshData()
      toast.info("Tab unlocked.")
    } catch {
      toast.error("Failed to unlock tab")
    }
  }

  const handleSwitchToTab = async (tabId: number) => {
    try {
      if (typeof chrome !== "undefined" && chrome.tabs?.update) {
        await chrome.tabs.update(tabId, { active: true })
      }
    } catch {
      toast.error("Could not switch to tab")
    }
  }

  const isHttpTab = Boolean(activeTabInfo?.url?.startsWith("http"))
  const currentMode = activeTabEntry?.mode

  return (
    <div className="flex h-full flex-col divide-y divide-heta-border">
      {/* Active Tab Protection (flat section, no Card) */}
      <div className="space-y-2 pb-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <Snowflake className="h-4 w-4 shrink-0 text-cyan-600 dark:text-cyan-400" />
            <h2 className="text-sm font-bold text-heta-text">
              Active Tab Protection
            </h2>
          </div>

          <div className="flex items-center gap-1">
            <IconButton
              onClick={() => setInfoDialogOpen(true)}
              size="sm"
              title="Mode Explanation & Help"
              tone="sky"
              variant="outline">
              <HelpCircle className="h-4 w-4" />
            </IconButton>

            <IconButton
              onClick={() => setOpenTabDialogOpen(true)}
              size="sm"
              title="Open in Protected Tab"
              tone="teal"
              variant="outline">
              <Plus className="h-4 w-4" />
            </IconButton>

            <IconButton
              onClick={() => void refreshData()}
              size="sm"
              title="Refresh Tab State"
              tone="neutral"
              variant="outline">
              <RefreshCw className="h-3.5 w-3.5" />
            </IconButton>
          </div>
        </div>

        {/* Tab URL Preview */}
        {activeTabInfo ? (
          <div className="space-y-0.5 rounded-lg bg-heta-surface-subtle/70 px-2.5 py-1.5">
            <div
              className="truncate text-xs font-semibold text-heta-text"
              title={activeTabInfo.title}>
              {activeTabInfo.title}
            </div>
            <div
              className="truncate font-mono text-[11px] text-heta-muted"
              title={activeTabInfo.url}>
              {activeTabInfo.url}
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11.5px] text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            Please focus an active web page (http/https) to enable tab freeze
            protection.
          </div>
        )}

        {/* Mode Selector Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            className={`flex flex-col items-start gap-0.5 rounded-lg border p-2.5 text-left transition ${
              currentMode === "freeze"
                ? "border-amber-400 bg-amber-50 dark:border-amber-500/60 dark:bg-amber-500/15"
                : "border-heta-border bg-transparent hover:border-amber-300 hover:bg-amber-50/50 dark:hover:border-amber-500/40 dark:hover:bg-amber-500/10"
            } ${!isHttpTab ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
            disabled={!isHttpTab}
            onClick={() => void handleToggleMode("freeze")}
            type="button">
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Lock
                  className={`h-3.5 w-3.5 ${
                    currentMode === "freeze"
                      ? "text-amber-600 dark:text-amber-400"
                      : "text-heta-muted"
                  }`}
                />
                <span
                  className={`text-xs font-bold ${
                    currentMode === "freeze"
                      ? "text-amber-900 dark:text-amber-200"
                      : "text-heta-text"
                  }`}>
                  Freeze Mode
                </span>
              </div>
              <Badge
                className={
                  currentMode === "freeze"
                    ? "bg-amber-500 px-1.5 py-0 text-[9px] text-white"
                    : "px-1.5 py-0 text-[9px]"
                }>
                F
              </Badge>
            </div>
            <p className="text-[10px] leading-tight text-heta-muted">
              Strict lock: Blocks all navigations & clicks
            </p>
          </button>

          <button
            className={`flex flex-col items-start gap-0.5 rounded-lg border p-2.5 text-left transition ${
              currentMode === "anti-redirect"
                ? "border-violet-400 bg-violet-50 dark:border-violet-500/60 dark:bg-violet-500/15"
                : "border-heta-border bg-transparent hover:border-violet-300 hover:bg-violet-50/50 dark:hover:border-violet-500/40 dark:hover:bg-violet-500/10"
            } ${!isHttpTab ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
            disabled={!isHttpTab}
            onClick={() => void handleToggleMode("anti-redirect")}
            type="button">
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-1.5">
                <ShieldAlert
                  className={`h-3.5 w-3.5 ${
                    currentMode === "anti-redirect"
                      ? "text-violet-600 dark:text-violet-400"
                      : "text-heta-muted"
                  }`}
                />
                <span
                  className={`text-xs font-bold ${
                    currentMode === "anti-redirect"
                      ? "text-violet-900 dark:text-violet-200"
                      : "text-heta-text"
                  }`}>
                  Anti-Redirect
                </span>
              </div>
              <Badge
                className={
                  currentMode === "anti-redirect"
                    ? "bg-violet-500 px-1.5 py-0 text-[9px] text-white"
                    : "px-1.5 py-0 text-[9px]"
                }>
                A
              </Badge>
            </div>
            <p className="text-[10px] leading-tight text-heta-muted">
              Smart lock: Blocks auto-redirects, allows clicks
            </p>
          </button>
        </div>

        {/* Active Status Footer */}
        {activeTabEntry ? (
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span
                  className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${
                    currentMode === "freeze" ? "bg-amber-400" : "bg-violet-400"
                  }`}
                />
                <span
                  className={`relative inline-flex h-2 w-2 rounded-full ${
                    currentMode === "freeze" ? "bg-amber-500" : "bg-violet-500"
                  }`}
                />
              </span>
              <span className="text-[11px] font-medium text-heta-text-secondary">
                {currentMode === "freeze"
                  ? "Active: Full Navigation Freeze"
                  : "Active: Anti-Redirect Guard"}
              </span>
            </div>

            <Button
              className="h-6 border-rose-200 px-2 text-[10.5px] text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-400 dark:hover:bg-rose-500/15"
              onClick={() =>
                activeTabInfo && void handleUnlockTab(activeTabInfo.id)
              }
              size="sm"
              variant="ghost">
              <Unlock className="mr-1 h-3 w-3" />
              Unlock Tab
            </Button>
          </div>
        ) : null}
      </div>

      {/* Protected Tabs List (flat section, no Card) */}
      <div className="flex min-h-0 flex-1 flex-col pt-3">
        <div className="mb-1.5 flex items-center gap-1.5">
          <h3 className="text-xs font-bold text-heta-text">Protected Tabs</h3>
          <Badge className="text-[10px]">{allEntries.length}</Badge>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {loading ? (
            <div className="py-6 text-center text-xs text-heta-muted">
              Loading protected tabs...
            </div>
          ) : allEntries.length === 0 ? (
            <EmptyState
              description="Focus any browser tab and select Freeze or Anti-Redirect to protect it from unwanted navigation."
              title="No tabs currently locked"
            />
          ) : (
            <div className="divide-y divide-heta-border-subtle">
              {allEntries.map((item) => {
                const isCurrent = activeTabInfo?.id === item.tabId

                return (
                  <div
                    className={`flex items-center justify-between gap-2 px-1 py-2 text-xs transition ${
                      isCurrent
                        ? "bg-heta-primary-soft/60"
                        : "hover:bg-heta-surface-subtle/60"
                    }`}
                    key={item.tabId}>
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                      <Badge
                        className={
                          item.mode === "freeze"
                            ? "shrink-0 bg-amber-500 px-1 py-0 font-mono text-[9px] text-white"
                            : "shrink-0 bg-violet-500 px-1 py-0 font-mono text-[9px] text-white"
                        }>
                        {item.mode === "freeze" ? "F" : "A"}
                      </Badge>

                      <div className="min-w-0 flex-1">
                        <div
                          className="truncate text-[11.5px] font-medium text-heta-text"
                          title={item.title}>
                          {item.title}
                        </div>
                        <div
                          className="truncate font-mono text-[10px] text-heta-muted"
                          title={item.lockedUrl}>
                          {item.lockedUrl}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <IconButton
                        onClick={() => void handleSwitchToTab(item.tabId)}
                        size="xs"
                        title="Switch to this tab"
                        tone="teal"
                        variant="ghost">
                        <ExternalLink className="h-3.5 w-3.5" />
                      </IconButton>
                      <IconButton
                        onClick={() => void handleUnlockTab(item.tabId)}
                        size="xs"
                        title="Unlock tab"
                        variant="danger">
                        <Trash2 className="h-3.5 w-3.5" />
                      </IconButton>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Dialogs */}
      <FreezeTabInfoDialog
        onClose={() => setInfoDialogOpen(false)}
        open={infoDialogOpen}
      />
      <OpenProtectedTabDialog
        initialUrl={dialogInitialUrl}
        onClose={() => {
          setOpenTabDialogOpen(false)
          setDialogInitialUrl("")
        }}
        onSuccess={() => void refreshData()}
        open={openTabDialogOpen}
      />
    </div>
  )
}
