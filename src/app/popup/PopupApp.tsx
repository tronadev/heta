import {
  ArrowRightLeft,
  Ban,
  Layers3,
  ListOrdered,
  ScanSearch,
  SquarePen,
  UserRound
} from "lucide-react"
import { useMemo } from "react"

import { useStorage } from "@plasmohq/storage/hook"

import {
  APP_DESCRIPTION,
  APP_NAME,
  APP_TABS,
  createDefaultCurrentState,
  STORAGE_KEYS,
  TAB_LABELS,
  TAB_ORDER,
  type AppTabId,
  type PersistedCurrentState,
  type ProfileData
} from "../../core"
import {
  BatchUrlFeature,
  BlockSiteFeature,
  ExtractorFeature,
  InstancesFeature,
  ProfilesFeature,
  RedirectFeature,
  UrlEditorFeature
} from "../../features"
import { Badge, Tabs } from "../../ui"

const tabIconMap: Record<AppTabId, JSX.Element> = {
  [APP_TABS.BATCH_URL]: <ListOrdered className="h-4 w-4" />,
  [APP_TABS.EXTRACTOR]: <ScanSearch className="h-4 w-4" />,
  [APP_TABS.BLOCK_SITE]: <Ban className="h-4 w-4" />,
  [APP_TABS.REDIRECT]: <ArrowRightLeft className="h-4 w-4" />,
  [APP_TABS.INSTANCE]: <Layers3 className="h-4 w-4" />,
  [APP_TABS.PROFILES]: <UserRound className="h-4 w-4" />,
  [APP_TABS.URL_EDITOR]: <SquarePen className="h-4 w-4" />
}

const normalizeProfileState = (data: ProfileData): PersistedCurrentState => {
  const defaults = createDefaultCurrentState()

  return {
    ...defaults,
    ...data,
    batchUrl: {
      ...defaults.batchUrl,
      ...(data.batchUrl ?? {})
    },
    blockedDomains: Array.isArray(data.blockedDomains)
      ? data.blockedDomains
      : [],
    redirectRules: Array.isArray(data.redirectRules) ? data.redirectRules : []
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

  const state = currentState ?? createDefaultCurrentState()

  const tabItems = useMemo(
    () =>
      TAB_ORDER.map((tabId) => ({
        id: tabId,
        label: TAB_LABELS[tabId],
        icon: tabIconMap[tabId]
      })),
    []
  )

  return (
    <main className="flex h-[590px] w-[520px] flex-col overflow-hidden bg-[var(--heta-bg)] p-3 text-slate-800">
      <div className="flex flex-1 flex-col space-y-2.5 overflow-hidden">
        <header className="rounded-xl border border-[var(--heta-border)] bg-white/80 p-2.5 shadow-soft backdrop-blur-sm">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-base font-black tracking-tight text-slate-800">
              {APP_NAME}
            </h1>
            <Badge className="bg-cyan-100 text-cyan-800">
              Plasmo + Storage
            </Badge>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">{APP_DESCRIPTION}</p>
        </header>

        <Tabs
          activeTab={activeTab ?? APP_TABS.BATCH_URL}
          items={tabItems}
          onChange={(tab) => {
            void setActiveTab(tab)
          }}
        />

        <section className="flex-1 overflow-y-auto rounded-xl pb-2 pr-0.5">
          {activeTab === APP_TABS.BATCH_URL ? (
            <BatchUrlFeature
              onChange={(batchUrl) =>
                setCurrentState({
                  ...state,
                  batchUrl
                })
              }
              value={state.batchUrl}
            />
          ) : null}

          {activeTab === APP_TABS.EXTRACTOR ? (
            <ExtractorFeature
              exportFormat={state.exportFormat}
              onExportFormatChange={(exportFormat) =>
                setCurrentState({
                  ...state,
                  exportFormat
                })
              }
            />
          ) : null}

          {activeTab === APP_TABS.BLOCK_SITE ? (
            <BlockSiteFeature
              onChange={(blockedDomains) =>
                setCurrentState({
                  ...state,
                  blockedDomains
                })
              }
              value={state.blockedDomains}
            />
          ) : null}

          {activeTab === APP_TABS.REDIRECT ? (
            <RedirectFeature
              onChange={(redirectRules) =>
                setCurrentState({
                  ...state,
                  redirectRules
                })
              }
              value={state.redirectRules}
            />
          ) : null}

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
    </main>
  )
}
