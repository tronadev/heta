import { useEffect, useState } from "react"

import {
  resolveLocalizedMessage,
  type FreezeEntry,
  type FreezeMode
} from "../../core"
import { useTranslation } from "../../core/i18n/react"
import { useConfirm, useToast } from "../../ui"
import { ActiveTabProtectionPanel } from "./components/ActiveTabProtectionPanel"
import { EditProtectedUrlDialog } from "./components/EditProtectedUrlDialog"
import { FreezeTabInfoDialog } from "./components/FreezeTabInfoDialog"
import { OpenProtectedTabDialog } from "./components/OpenProtectedTabDialog"
import { ProtectedTabsList } from "./components/ProtectedTabsList"
import { useFreezeTabs } from "./hooks/useFreezeTabs"

export const FreezeTabFeature = () => {
  const { t } = useTranslation()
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
      toast.error(
        resolveLocalizedMessage(result, t, t("freezeTab.toasts.updateFailed"))
      )
    }
  }

  const handleUnlockTab = async (tabId: number) => {
    const target = allEntries.find((e) => e.tabId === tabId)
    const ok = await confirm({
      title: t("freezeTab.confirm.unlockTitle"),
      description: t("freezeTab.confirm.unlockDescription", {
        title: target?.title || t("freezeTab.confirm.thisTabFallback")
      }),
      confirmLabel: t("freezeTab.unlockTab"),
      variant: "warning",
      defaultFocus: "confirm"
    })
    if (!ok) return

    const unlocked = await unlockTab(tabId)
    if (!unlocked) {
      toast.error(t("freezeTab.toasts.unlockFailed"))
    }
  }

  const handleUnlockAll = async () => {
    const ok = await confirm({
      title: t("freezeTab.confirm.unlockAllTitle"),
      description: t("freezeTab.confirm.unlockAllDescription", {
        count: allEntries.length
      }),
      confirmLabel: t("freezeTab.unlockAll"),
      variant: "danger",
      defaultFocus: "cancel"
    })
    if (!ok) return

    const result = await unlockAllTabs()
    if (!result.success) {
      toast.error(
        resolveLocalizedMessage(
          result,
          t,
          t("freezeTab.toasts.unlockAllFailed")
        )
      )
    }
  }

  const handleSwitchToTab = async (tabId: number) => {
    const ok = await switchToTab(tabId)
    if (!ok) {
      toast.error(t("freezeTab.toasts.switchFailed"))
    }
  }

  const handleRequestHostAccess = async () => {
    const granted = await requestHostAccess()
    if (granted) {
      toast.success(t("freezeTab.hostAccess.granted"))
    } else {
      toast.error(t("freezeTab.hostAccess.required"))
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
