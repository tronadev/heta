import { useEffect, useState } from "react"

import {
  FREEZE_MODE_MAP,
  type FreezeEntry,
  type FreezeMode
} from "../../core"
import { useConfirm, useToast } from "../../ui"
import { ActiveTabProtectionPanel } from "./components/ActiveTabProtectionPanel"
import { EditProtectedUrlDialog } from "./components/EditProtectedUrlDialog"
import { FreezeTabInfoDialog } from "./components/FreezeTabInfoDialog"
import { OpenProtectedTabDialog } from "./components/OpenProtectedTabDialog"
import { ProtectedTabsList } from "./components/ProtectedTabsList"
import { useFreezeTabs } from "./hooks/useFreezeTabs"

export const FreezeTabFeature = () => {
  const {
    activeTabInfo,
    activeTabEntry,
    allEntries,
    loading,
    hasHostAccess,
    pendingUrl,
    refresh,
    toggleMode,
    editTabUrl,
    unlockTab,
    unlockAllTabs,
    switchToTab,
    requestHostAccess,
    clearPendingUrl
  } = useFreezeTabs()

  const [infoDialogOpen, setInfoDialogOpen] = useState(false)
  const [openTabDialogOpen, setOpenTabDialogOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState<FreezeEntry | null>(null)
  const [dialogInitialUrl, setDialogInitialUrl] = useState("")
  const toast = useToast()
  const confirm = useConfirm()

  useEffect(() => {
    if (pendingUrl) {
      setDialogInitialUrl(pendingUrl)
      setOpenTabDialogOpen(true)
      clearPendingUrl()
    }
  }, [pendingUrl, clearPendingUrl])

  const handleToggleMode = async (mode: FreezeMode) => {
    const result = await toggleMode(mode)
    if (!result.success) {
      toast.error(result.message || "Failed to update freeze state.")
      return
    }

    if (result.data?.active && result.data.entry) {
      toast.success(FREEZE_MODE_MAP[mode].enabledToast)
    } else {
      toast.info("Tab unlocked.")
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

    const unlocked = await unlockTab(tabId)
    if (unlocked) {
      toast.info("Tab unlocked.")
    } else {
      toast.error("Failed to unlock tab.")
    }
  }

  const handleUnlockAll = async () => {
    const ok = await confirm({
      title: "Unlock all protected tabs?",
      description: `Disable protection for all ${allEntries.length} protected tab(s)?`,
      confirmLabel: "Unlock All",
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const result = await unlockAllTabs()
    if (result.success) {
      toast.info(result.message || "All tabs unlocked.")
    } else {
      toast.error(result.message || "Failed to unlock tabs.")
    }
  }

  const handleSwitchToTab = async (tabId: number) => {
    const ok = await switchToTab(tabId)
    if (!ok) {
      toast.error("Could not switch to tab.")
    }
  }

  const handleRequestHostAccess = async () => {
    const granted = await requestHostAccess()
    if (granted) {
      toast.success("Website access granted.")
    } else {
      toast.error("Website access is required to apply tab protection.")
    }
  }

  return (
    <div className="flex h-full flex-col divide-y divide-heta-border">
      <ActiveTabProtectionPanel
        activeTabEntry={activeTabEntry}
        activeTabInfo={activeTabInfo}
        hasHostAccess={hasHostAccess}
        onOpenCreate={() => setOpenTabDialogOpen(true)}
        onOpenInfo={() => setInfoDialogOpen(true)}
        onRefresh={() => void refresh()}
        onRequestHostAccess={() => void handleRequestHostAccess()}
        onToggleMode={(mode) => void handleToggleMode(mode)}
        onUnlockCurrent={(tabId) => void handleUnlockTab(tabId)}
      />

      <ProtectedTabsList
        activeTabId={activeTabInfo?.id ?? null}
        entries={allEntries}
        loading={loading}
        onEditTab={(entry) => setEditingEntry(entry)}
        onSwitchToTab={(tabId) => void handleSwitchToTab(tabId)}
        onUnlockAll={() => void handleUnlockAll()}
        onUnlockTab={(tabId) => void handleUnlockTab(tabId)}
      />

      <EditProtectedUrlDialog
        entry={editingEntry}
        onClose={() => setEditingEntry(null)}
        onSave={editTabUrl}
        open={Boolean(editingEntry)}
      />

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
        onSuccess={() => void refresh()}
        open={openTabDialogOpen}
      />
    </div>
  )
}
