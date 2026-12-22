import {
  ArrowRightLeft,
  Ban,
  Layers3,
  ListOrdered,
  ScanSearch,
  Snowflake,
  SquarePen,
  UserRound
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"

import {
  ACTIVE_TAB_TABS,
  addMultipleUrlsToInstance,
  APP_TABS,
  buildTabsFromUrls,
  createDefaultCurrentState,
  createNewInstance,
  getActivePopupTab,
  getModeForTab,
  getPendingProtectedUrl,
  loadInstances,
  navigateTo,
  resolveLocalizedMessage,
  STORAGE_KEYS,
  useExtensionStorage,
  useTheme,
  WORKSPACE_TABS,
  type AppMode,
  type AppTabId,
  type InstanceRecord,
  type PersistedCurrentState
} from "../../core"
import { useTranslation } from "../../core/i18n/react"
import {
  BatchUrlFeature,
  BlockSiteFeature,
  ExtractorFeature,
  FreezeTabFeature,
  InstanceFormDialog,
  InstancesFeature,
  ProfilesFeature,
  RedirectFeature,
  SelectInstanceDialog,
  UrlEditorFeature,
  type InstanceFormData
} from "../../features"
import {
  ConfirmProvider,
  Tabs,
  ToastProvider,
  useDialog,
  useKeyboardShortcuts,
  useToast,
  type KeyboardShortcut
} from "../../ui"
import { AboutModal } from "./components/AboutModal"
import { PopupToolbar } from "./components/PopupToolbar"
import { SettingsModal } from "./components/SettingsModal"
import { ShortcutsModal } from "./components/ShortcutsModal"

const tabIconMap: Record<AppTabId, JSX.Element> = {
  [APP_TABS.BATCH_URL]: <ListOrdered className="h-4 w-4" />,
  [APP_TABS.EXTRACTOR]: <ScanSearch className="h-4 w-4" />,
  [APP_TABS.BLOCK_SITE]: <Ban className="h-4 w-4" />,
  [APP_TABS.REDIRECT]: <ArrowRightLeft className="h-4 w-4" />,
  [APP_TABS.INSTANCE]: <Layers3 className="h-4 w-4" />,
  [APP_TABS.PROFILES]: <UserRound className="h-4 w-4" />,
  [APP_TABS.FREEZE_TAB]: <Snowflake className="h-4 w-4" />,
  [APP_TABS.URL_EDITOR]: <SquarePen className="h-4 w-4" />
}

const PopupShell = () => {
  useTheme()
  const { t } = useTranslation()
  const toast = useToast()
  const selectInstanceDialog = useDialog()
  const createInstanceDialog = useDialog()

  const [pendingBatchUrls, setPendingBatchUrls] = useState<string[]>([])
  const [availableInstances, setAvailableInstances] = useState<
    InstanceRecord[]
  >([])

  const [activeTab, setActiveTab] = useExtensionStorage<AppTabId>(
    STORAGE_KEYS.ACTIVE_TAB,
    APP_TABS.BATCH_URL
  )

  const [currentState, setCurrentState] =
    useExtensionStorage<PersistedCurrentState>(
      STORAGE_KEYS.CURRENT_STATE,
      createDefaultCurrentState()
    )

  const [aboutOpen, setAboutOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)

  const currentTab = activeTab ?? APP_TABS.BATCH_URL
  const mode = getModeForTab(currentTab)

  // Synchronize on popup mount (especially when triggered with a pending URL from context menu)
  useEffect(() => {
    const syncInitialNavigation = async () => {
      try {
        const pendingUrl = await getPendingProtectedUrl()
        if (pendingUrl) {
          void setActiveTab(APP_TABS.FREEZE_TAB)
          void navigateTo({
            mode: "active-tab",
            tabId: APP_TABS.FREEZE_TAB
          })
          return
        }

        const savedTab = await getActivePopupTab()
        if (savedTab && savedTab !== activeTab) {
          void setActiveTab(savedTab)
        }
      } catch (err) {
        console.error("Failed to sync initial popup navigation", err)
      }
    }

    void syncInitialNavigation()
  }, [])

  const handleModeChange = (newMode: AppMode) => {
    if (newMode === mode) return
    const targetTab =
      newMode === "workspace" ? APP_TABS.BATCH_URL : APP_TABS.FREEZE_TAB
    void setActiveTab(targetTab)
    void navigateTo({ mode: newMode, tabId: targetTab })
  }

  const visibleTabIds = mode === "workspace" ? WORKSPACE_TABS : ACTIVE_TAB_TABS

  const isAnyModalOpen =
    aboutOpen ||
    settingsOpen ||
    shortcutsOpen ||
    selectInstanceDialog.open ||
    createInstanceDialog.open

  const handleOpenAddUrlsToInstance = async (urls: string[]) => {
    const instList = await loadInstances()
    setAvailableInstances(instList)
    setPendingBatchUrls(urls)
    selectInstanceDialog.onOpen()
  }

  const handleConfirmAddUrlsToInstance = async (instanceId: string) => {
    const res = await addMultipleUrlsToInstance(instanceId, pendingBatchUrls)
    if (res.success && res.data) {
      toast.success(
        t("batchUrl.toasts.addedToInstance", { name: res.data.name })
      )
    } else {
      toast.error(
        resolveLocalizedMessage(res, t, t("batchUrl.toasts.addToInstanceFailed"))
      )
    }
    setPendingBatchUrls([])
  }

  const handleOpenCreateInstanceFromUrls = (urls: string[]) => {
    setPendingBatchUrls(urls)
    createInstanceDialog.onOpen()
  }

  const handleSubmitCreateInstanceFromUrls = async (data: InstanceFormData) => {
    const res = await createNewInstance(
      {
        name: data.name,
        color: data.color,
        icon: data.icon
      },
      false,
      buildTabsFromUrls(pendingBatchUrls)
    )
    if (res.success && res.data) {
      toast.success(
        t("batchUrl.toasts.createdInstance", {
          name: res.data.name,
          count: res.data.tabs.length
        })
      )
    } else {
      toast.error(
        resolveLocalizedMessage(res, t, t("batchUrl.toasts.createInstanceFailed"))
      )
    }
    setPendingBatchUrls([])
  }

  // Register fixed keyboard shortcuts (1, 2, Q, W)
  const shortcutsList: KeyboardShortcut[] = useMemo(() => {
    return [
      {
        key: "1",
        ignoreInput: true,
        handler: () => {
          if (!isAnyModalOpen) {
            handleModeChange("workspace")
          }
        }
      },
      {
        key: "2",
        ignoreInput: true,
        handler: () => {
          if (!isAnyModalOpen) {
            handleModeChange("active-tab")
          }
        }
      },
      {
        key: "q",
        ignoreInput: true,
        handler: () => {
          if (isAnyModalOpen) return
          const currentIndex = visibleTabIds.indexOf(currentTab)
          if (currentIndex !== -1) {
            const prevIndex =
              (currentIndex - 1 + visibleTabIds.length) % visibleTabIds.length
            const prevTab = visibleTabIds[prevIndex]
            void setActiveTab(prevTab)
            void navigateTo({ tabId: prevTab })
          }
        }
      },
      {
        key: "w",
        ignoreInput: true,
        handler: () => {
          if (isAnyModalOpen) return
          const currentIndex = visibleTabIds.indexOf(currentTab)
          if (currentIndex !== -1) {
            const nextIndex = (currentIndex + 1) % visibleTabIds.length
            const nextTab = visibleTabIds[nextIndex]
            void setActiveTab(nextTab)
            void navigateTo({ tabId: nextTab })
          }
        }
      }
    ]
  }, [visibleTabIds, currentTab, mode, isAnyModalOpen])

  useKeyboardShortcuts(shortcutsList, { enabled: true })

  const state = currentState ?? createDefaultCurrentState()

  const tabItems = useMemo(
    () =>
      visibleTabIds.map((tabId) => ({
        id: tabId,
        label: t(`app.tabs.${tabId}`),
        icon: tabIconMap[tabId]
      })),
    [t, visibleTabIds]
  )

  return (
    <main className="flex h-[590px] w-[520px] flex-col overflow-hidden bg-heta-surface text-heta-text">
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Modular Popup Toolbar */}
            <PopupToolbar
              mode={mode}
              onModeChange={handleModeChange}
              onOpenAbout={() => setAboutOpen(true)}
              onOpenSettings={() => setSettingsOpen(true)}
              onOpenShortcuts={() => setShortcutsOpen(true)}
            />

            {/* Navigation Tabs (filtered by active mode) */}
            <Tabs
              activeTab={currentTab}
              items={tabItems}
              nextGroupTitle={
                mode === "workspace"
                  ? t("app.modes.switchToActiveTabHint")
                  : t("app.modes.switchToWorkspaceHint")
              }
              onChange={(tab) => {
                void setActiveTab(tab)
                void navigateTo({ tabId: tab })
              }}
              onNextGroup={() =>
                handleModeChange(
                  mode === "workspace" ? "active-tab" : "workspace"
                )
              }
              onPrevGroup={() =>
                handleModeChange(
                  mode === "workspace" ? "active-tab" : "workspace"
                )
              }
              prevGroupTitle={
                mode === "workspace"
                  ? t("app.modes.switchToActiveTabHint")
                  : t("app.modes.switchToWorkspaceHint")
              }
            />

            {/* Feature Views Container */}
            <section className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-heta-surface px-2.5 py-2">
              {activeTab === APP_TABS.BATCH_URL ? (
                <BatchUrlFeature
                  onAddUrlsToInstance={handleOpenAddUrlsToInstance}
                  onBlockDomains={async (domains) => {
                    await setCurrentState({ ...state, blockedDomains: domains })
                  }}
                  onChange={(val) =>
                    setCurrentState({ ...state, batchUrl: val })
                  }
                  onCreateInstanceFromUrls={handleOpenCreateInstanceFromUrls}
                  value={state.batchUrl}
                />
              ) : null}

              {activeTab === APP_TABS.EXTRACTOR ? (
                <ExtractorFeature
                  exportFormat={state.exportFormat}
                  onExportFormatChange={(format) =>
                    setCurrentState({ ...state, exportFormat: format })
                  }
                />
              ) : null}

              {activeTab === APP_TABS.BLOCK_SITE ? (
                <BlockSiteFeature
                  onChange={(domains) =>
                    setCurrentState({ ...state, blockedDomains: domains })
                  }
                  value={state.blockedDomains}
                />
              ) : null}

              {activeTab === APP_TABS.REDIRECT ? (
                <RedirectFeature
                  onChange={(rules) =>
                    setCurrentState({ ...state, redirectRules: rules })
                  }
                  value={state.redirectRules}
                />
              ) : null}

              {activeTab === APP_TABS.FREEZE_TAB ? <FreezeTabFeature /> : null}

              {activeTab === APP_TABS.INSTANCE ? (
                <InstancesFeature
                  onOpenInBatch={async (urls) => {
                    await setCurrentState({
                      ...state,
                      batchUrl: {
                        ...state.batchUrl,
                        generatedUrls: urls,
                        currentOpenIndex: 0
                      }
                    })
                    void setActiveTab(APP_TABS.BATCH_URL)
                    void navigateTo({
                      mode: "workspace",
                      tabId: APP_TABS.BATCH_URL
                    })
                  }}
                />
              ) : null}

              {activeTab === APP_TABS.PROFILES ? (
                <ProfilesFeature
                  currentState={state}
                  onApplyCurrentState={(nextState) =>
                    setCurrentState(nextState)
                  }
                />
              ) : null}

              {activeTab === APP_TABS.URL_EDITOR ? <UrlEditorFeature /> : null}
            </section>
          </div>

          {/* Modals */}
          <SelectInstanceDialog
            instances={availableInstances}
            onClose={() => {
              selectInstanceDialog.onClose()
              setPendingBatchUrls([])
            }}
            onConfirm={handleConfirmAddUrlsToInstance}
            open={selectInstanceDialog.open}
            urlCount={pendingBatchUrls.length}
          />
          <InstanceFormDialog
            onClose={() => {
              createInstanceDialog.onClose()
              setPendingBatchUrls([])
            }}
            onSubmit={handleSubmitCreateInstanceFromUrls}
            open={createInstanceDialog.open}
            showCaptureTabsOption={false}
          />
          <ShortcutsModal
            onClose={() => setShortcutsOpen(false)}
            open={shortcutsOpen}
          />
          <SettingsModal
            onClose={() => setSettingsOpen(false)}
            open={settingsOpen}
          />
          <AboutModal onClose={() => setAboutOpen(false)} open={aboutOpen} />
        </main>
  )
}

const LocalizedConfirmProvider = ({
  children
}: {
  children: React.ReactNode
}) => {
  const { t } = useTranslation()
  return (
    <ConfirmProvider
      defaultLabels={{
        confirmLabel: t("common.actions.confirm"),
        cancelLabel: t("common.actions.cancel")
      }}>
      {children}
    </ConfirmProvider>
  )
}

export const PopupApp = () => (
  <LocalizedConfirmProvider>
    <ToastProvider>
      <PopupShell />
    </ToastProvider>
  </LocalizedConfirmProvider>
)
