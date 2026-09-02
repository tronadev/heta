import {
  ArrowRightLeft,
  Ban,
  Heart,
  Info,
  Layers3,
  ListOrdered,
  ScanSearch,
  Settings,
  ShieldCheck,
  Snowflake,
  SquarePen,
  UserRound
} from "lucide-react"
import { useMemo, useState } from "react"

import { useStorage } from "@plasmohq/storage/hook"

import {
  ACTIVE_TAB_TABS,
  APP_ASSETS,
  APP_NAME,
  APP_TABS,
  createDefaultCurrentState,
  getModeForTab,
  STORAGE_KEYS,
  TAB_LABELS,
  WORKSPACE_TABS,
  type AppMode,
  type AppTabId,
  type PersistedCurrentState,
  type ProfileData
} from "../../core"
import {
  BatchUrlFeature,
  BlockSiteFeature,
  ExtractorFeature,
  FreezeTabFeature,
  InstancesFeature,
  ProfilesFeature,
  RedirectFeature,
  UrlEditorFeature
} from "../../features"
import { cn, ConfirmProvider, Tabs, ToastProvider } from "../../ui"
import { AboutModal } from "./components/AboutModal"
import { DonateModal } from "./components/DonateModal"
import { SettingsModal } from "./components/SettingsModal"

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

const normalizeProfileState = (
  profileData: ProfileData
): PersistedCurrentState => {
  const defaultState = createDefaultCurrentState()
  return {
    ...defaultState,
    ...profileData,
    batchUrl: {
      ...defaultState.batchUrl,
      ...(profileData.batchUrl ?? {})
    }
  }
}

export const PopupApp = () => {
  const [activeTab, setActiveTab] = useStorage<AppTabId>(
    STORAGE_KEYS.ACTIVE_TAB,
    APP_TABS.BATCH_URL
  )

  const [currentState, setCurrentState] = useStorage<PersistedCurrentState>(
    STORAGE_KEYS.CURRENT_STATE,
    createDefaultCurrentState()
  )

  const [aboutOpen, setAboutOpen] = useState(false)
  const [donateOpen, setDonateOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const currentTab = activeTab ?? APP_TABS.BATCH_URL
  const mode = getModeForTab(currentTab)

  const handleModeChange = (newMode: AppMode) => {
    if (newMode === mode) return
    if (newMode === "workspace") {
      void setActiveTab(APP_TABS.BATCH_URL)
    } else {
      void setActiveTab(APP_TABS.FREEZE_TAB)
    }
  }

  const visibleTabIds = mode === "workspace" ? WORKSPACE_TABS : ACTIVE_TAB_TABS

  const state = currentState ?? createDefaultCurrentState()

  const tabItems = useMemo(
    () =>
      visibleTabIds.map((tabId) => ({
        id: tabId,
        label: TAB_LABELS[tabId],
        icon: tabIconMap[tabId]
      })),
    [visibleTabIds]
  )

  return (
    <ConfirmProvider>
      <ToastProvider>
        <main className="flex h-[590px] w-[520px] flex-col overflow-hidden bg-[var(--heta-bg)] p-3 text-slate-800">
          <div className="flex flex-1 flex-col space-y-2.5 overflow-hidden">
            {/* Compact Appbar */}
            <header className="flex items-center justify-between rounded-xl border border-[var(--heta-border)] bg-white/85 px-3 py-2 shadow-soft backdrop-blur-sm">
              {/* Brand Logo & Name */}
              <div className="flex items-center gap-2">
                <img
                  alt="Heta"
                  className="h-6 w-6 rounded-md"
                  src={APP_ASSETS.APP_ICON}
                />
                <div className="flex items-center gap-1.5">
                  <h1 className="text-sm font-bold tracking-tight text-slate-800">
                    {APP_NAME}
                  </h1>
                </div>
              </div>

              {/* Mode Switch (Workspace vs Active Tab) */}
              <div className="flex items-center rounded-lg bg-slate-100/90 p-0.5 border border-slate-200/80 shadow-2xs">
                <button
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] transition-all duration-150",
                    mode === "workspace"
                      ? "bg-white text-teal-800 shadow-xs font-bold"
                      : "text-slate-500 font-medium hover:text-slate-800"
                  )}
                  onClick={() => handleModeChange("workspace")}
                  type="button">
                  <Layers3 className="h-3.5 w-3.5" />
                  <span>Workspace</span>
                </button>
                <button
                  className={cn(
                    "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] transition-all duration-150",
                    mode === "active-tab"
                      ? "bg-white text-teal-800 shadow-xs font-bold"
                      : "text-slate-500 font-medium hover:text-slate-800"
                  )}
                  onClick={() => handleModeChange("active-tab")}
                  type="button">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>Active Tab</span>
                </button>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1">
                {/* Donate Button */}
                <button
                  className="group flex h-7 w-7 items-center justify-center rounded-lg text-rose-500 transition hover:bg-rose-50 hover:text-rose-600"
                  onClick={() => setDonateOpen(true)}
                  title="Support Development (Donate)"
                  type="button">
                  <Heart className="h-4 w-4 transition group-hover:scale-110" />
                </button>

                {/* Settings Button */}
                <button
                  className="group flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                  onClick={() => setSettingsOpen(true)}
                  title="Extension Settings"
                  type="button">
                  <Settings className="h-4 w-4 transition group-hover:rotate-45" />
                </button>

                {/* About Button */}
                <button
                  className="group flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                  onClick={() => setAboutOpen(true)}
                  title="About Heta"
                  type="button">
                  <Info className="h-4 w-4 transition group-hover:scale-110" />
                </button>
              </div>
            </header>

            {/* Navigation Tabs (filtered by active mode) */}
            <Tabs
              activeTab={currentTab}
              items={tabItems}
              onChange={(tab) => {
                void setActiveTab(tab)
              }}
            />

            {/* Feature Views Container */}
            <section className="flex-1 overflow-y-auto rounded-xl pb-0.5 pr-0.5 flex flex-col min-h-0">
              {activeTab === APP_TABS.BATCH_URL ? (
                <BatchUrlFeature
                  onChange={(val) =>
                    setCurrentState({ ...state, batchUrl: val })
                  }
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

              {activeTab === APP_TABS.INSTANCE ? <InstancesFeature /> : null}

              {activeTab === APP_TABS.PROFILES ? (
                <ProfilesFeature
                  currentState={state}
                  onLoadProfile={(profileData) =>
                    setCurrentState(normalizeProfileState(profileData))
                  }
                />
              ) : null}

              {activeTab === APP_TABS.URL_EDITOR ? <UrlEditorFeature /> : null}
            </section>
          </div>

          {/* Modals */}
          <SettingsModal
            onClose={() => setSettingsOpen(false)}
            open={settingsOpen}
          />
          <AboutModal onClose={() => setAboutOpen(false)} open={aboutOpen} />
          <DonateModal onClose={() => setDonateOpen(false)} open={donateOpen} />
        </main>
      </ToastProvider>
    </ConfirmProvider>
  )
}
