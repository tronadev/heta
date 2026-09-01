import {
  ChevronDown,
  ChevronUp,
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
import { Badge, Button, Card, EmptyState, useConfirm, useToast } from "../../ui"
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
  const [protectedTabsExpanded, setProtectedTabsExpanded] = useState(true)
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

      // Check if there is a pending URL passed from context menu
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
    <div className="space-y-2.5">
      {/* Current Active Tab Control Card */}
      <Card className="border-[var(--heta-border)] bg-white p-3.5 shadow-soft">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-1.5 min-w-0">
            <Snowflake className="h-4 w-4 shrink-0 text-cyan-600" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Active Tab Protection
            </h3>
          </div>

          {/* Colored action buttons in header */}
          <div className="flex items-center gap-1">
            {/* 1. Mode Explanation */}
            <Button
              className="h-6 w-6 p-0 text-sky-600 hover:bg-sky-50 hover:text-sky-700"
              onClick={() => setInfoDialogOpen(true)}
              title="Mode Explanation & Help"
              variant="ghost">
              <HelpCircle className="h-3.5 w-3.5" />
            </Button>

            {/* 2. Open in Protected Tab */}
            <Button
              className="h-6 w-6 p-0 text-teal-600 hover:bg-teal-50 hover:text-teal-700"
              onClick={() => setOpenTabDialogOpen(true)}
              title="Open in Protected Tab"
              variant="ghost">
              <Plus className="h-3.5 w-3.5" />
            </Button>

            {/* 3. Refresh Tab */}
            <Button
              className="h-6 w-6 p-0 text-indigo-600 hover:bg-indigo-50 hover:text-indigo-700"
              onClick={() => void refreshData()}
              title="Refresh Tab State"
              variant="ghost">
              <RefreshCw className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Tab URL Preview */}
        <div className="mt-2.5">
          {activeTabInfo ? (
            <div className="rounded-lg bg-slate-50 p-2 border border-slate-100">
              <div
                className="text-[12px] font-semibold text-slate-800 truncate"
                title={activeTabInfo.title}>
                {activeTabInfo.title}
              </div>
              <div
                className="text-[11px] font-mono text-slate-500 truncate"
                title={activeTabInfo.url}>
                {activeTabInfo.url}
              </div>
            </div>
          ) : (
            <div className="rounded-lg bg-amber-50 p-2 text-[11.5px] text-amber-700 border border-amber-200/60">
              Please focus an active web page (http/https) to enable tab freeze
              protection.
            </div>
          )}
        </div>

        {/* Mode Selector Buttons */}
        <div className="mt-3 grid grid-cols-2 gap-2">
          {/* Freeze Mode Button */}
          <button
            type="button"
            disabled={!isHttpTab}
            onClick={() => void handleToggleMode("freeze")}
            className={`flex flex-col items-start gap-1 p-2.5 rounded-xl border transition-all text-left ${
              currentMode === "freeze"
                ? "bg-amber-50 border-amber-300 ring-2 ring-amber-400/30 shadow-xs"
                : "bg-white border-slate-200 hover:border-amber-300 hover:bg-amber-50/40"
            } ${!isHttpTab ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}>
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-1.5">
                <Lock
                  className={`h-3.5 w-3.5 ${currentMode === "freeze" ? "text-amber-600" : "text-slate-500"}`}
                />
                <span
                  className={`text-xs font-bold ${currentMode === "freeze" ? "text-amber-900" : "text-slate-700"}`}>
                  Freeze Mode
                </span>
              </div>
              <Badge
                className={
                  currentMode === "freeze"
                    ? "bg-amber-500 text-white text-[9px] px-1.5 py-0"
                    : "bg-slate-100 text-slate-500 text-[9px] px-1.5 py-0"
                }>
                F
              </Badge>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
              Strict lock: Blocks all navigations & clicks
            </p>
          </button>

          {/* Anti-Redirect Mode Button */}
          <button
            type="button"
            disabled={!isHttpTab}
            onClick={() => void handleToggleMode("anti-redirect")}
            className={`flex flex-col items-start gap-1 p-2.5 rounded-xl border transition-all text-left ${
              currentMode === "anti-redirect"
                ? "bg-violet-50 border-violet-300 ring-2 ring-violet-400/30 shadow-xs"
                : "bg-white border-slate-200 hover:border-violet-300 hover:bg-violet-50/40"
            } ${!isHttpTab ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}>
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-1.5">
                <ShieldAlert
                  className={`h-3.5 w-3.5 ${currentMode === "anti-redirect" ? "text-violet-600" : "text-slate-500"}`}
                />
                <span
                  className={`text-xs font-bold ${currentMode === "anti-redirect" ? "text-violet-900" : "text-slate-700"}`}>
                  Anti-Redirect
                </span>
              </div>
              <Badge
                className={
                  currentMode === "anti-redirect"
                    ? "bg-violet-500 text-white text-[9px] px-1.5 py-0"
                    : "bg-slate-100 text-slate-500 text-[9px] px-1.5 py-0"
                }>
                A
              </Badge>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight mt-0.5">
              Smart lock: Blocks auto-redirects, allows clicks
            </p>
          </button>
        </div>

        {/* Current Active Status Footer */}
        {activeTabEntry ? (
          <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-slate-100">
            <div className="flex items-center gap-1.5">
              <span className="relative flex h-2 w-2">
                <span
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    currentMode === "freeze" ? "bg-amber-400" : "bg-violet-400"
                  }`}
                />
                <span
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    currentMode === "freeze" ? "bg-amber-500" : "bg-violet-500"
                  }`}
                />
              </span>
              <span className="text-[11px] font-medium text-slate-600">
                {currentMode === "freeze"
                  ? "Active: Full Navigation Freeze"
                  : "Active: Anti-Redirect Guard"}
              </span>
            </div>

            <Button
              size="sm"
              variant="ghost"
              className="h-6 text-[10.5px] px-2 text-rose-600 hover:bg-rose-50 border-rose-200"
              onClick={() =>
                activeTabInfo && void handleUnlockTab(activeTabInfo.id)
              }>
              <Unlock className="h-3 w-3 mr-1" />
              Unlock Tab
            </Button>
          </div>
        ) : null}
      </Card>

      {/* List of All Frozen Tabs (Collapsible / Expandable) */}
      <Card className="border-[var(--heta-border)] bg-white p-3 shadow-soft">
        <button
          type="button"
          onClick={() => setProtectedTabsExpanded(!protectedTabsExpanded)}
          className="flex w-full items-center justify-between text-left group">
          <div className="flex items-center gap-1.5">
            <h3 className="text-xs font-bold text-slate-700 group-hover:text-slate-900">
              Protected Tabs
            </h3>
            <Badge className="bg-slate-100 text-slate-600 text-[10px]">
              {allEntries.length}
            </Badge>
          </div>

          <div className="flex items-center gap-1 text-slate-400 group-hover:text-slate-600">
            <span className="text-[10.5px] font-medium">
              {protectedTabsExpanded ? "Collapse" : "Expand"}
            </span>
            {protectedTabsExpanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </div>
        </button>

        {protectedTabsExpanded ? (
          <div className="mt-2.5 pt-2 border-t border-slate-100">
            {loading ? (
              <div className="py-4 text-center text-xs text-slate-400">
                Loading protected tabs...
              </div>
            ) : allEntries.length === 0 ? (
              <EmptyState
                description="Focus any browser tab and select Freeze or Anti-Redirect to protect it from unwanted navigation."
                title="No tabs currently locked"
              />
            ) : (
              <div className="max-h-[160px] overflow-y-auto space-y-1.5 pr-0.5">
                {allEntries.map((item) => {
                  const isCurrent = activeTabInfo?.id === item.tabId

                  return (
                    <div
                      key={item.tabId}
                      className={`flex items-center justify-between gap-2 rounded-lg border p-2 text-xs transition-colors ${
                        isCurrent
                          ? "border-teal-300 bg-teal-50/40"
                          : "border-slate-100 bg-slate-50/60 hover:bg-slate-50"
                      }`}>
                      <div className="flex items-center gap-2 min-w-0 flex-1">
                        <Badge
                          className={
                            item.mode === "freeze"
                              ? "bg-amber-500 text-white font-mono text-[9px] px-1 py-0 shrink-0"
                              : "bg-violet-500 text-white font-mono text-[9px] px-1 py-0 shrink-0"
                          }>
                          {item.mode === "freeze" ? "F" : "A"}
                        </Badge>

                        <div className="min-w-0 flex-1">
                          <div
                            className="font-medium text-slate-800 truncate text-[11.5px]"
                            title={item.title}>
                            {item.title}
                          </div>
                          <div
                            className="font-mono text-slate-400 truncate text-[10px]"
                            title={item.lockedUrl}>
                            {item.lockedUrl}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          className="h-6 w-6 p-0 text-slate-400 hover:text-teal-600"
                          onClick={() => void handleSwitchToTab(item.tabId)}
                          title="Switch to this tab"
                          variant="ghost">
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                        <Button
                          className="h-6 w-6 p-0 text-slate-400 hover:text-rose-600"
                          onClick={() => void handleUnlockTab(item.tabId)}
                          title="Unlock tab"
                          variant="ghost">
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        ) : null}
      </Card>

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
