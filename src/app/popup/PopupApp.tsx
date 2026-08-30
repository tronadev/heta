import { useEffect, useMemo, useState } from "react"
import {
  ArrowRightLeft,
  Ban,
  Layers3,
  ListOrdered,
  ScanSearch,
  SquarePen,
  UserRound
} from "lucide-react"

import {
  APP_DESCRIPTION,
  APP_NAME,
  APP_TABS,
  createDefaultCurrentState,
  getActivePopupTab,
  getCurrentState,
  saveActivePopupTab,
  saveCurrentState,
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
    blockedDomains: Array.isArray(data.blockedDomains) ? data.blockedDomains : [],
    redirectRules: Array.isArray(data.redirectRules) ? data.redirectRules : []
  }
}

export const PopupApp = () => {
  const [ready, setReady] = useState(false)
  const [activeTab, setActiveTab] = useState<AppTabId>(APP_TABS.BATCH_URL)
  const [currentState, setCurrentState] =
    useState<PersistedCurrentState>(createDefaultCurrentState())

  useEffect(() => {
    const load = async () => {
      const [storedTab, storedState] = await Promise.all([
        getActivePopupTab(),
        getCurrentState()
      ])

      setActiveTab(storedTab)
      setCurrentState(storedState)
      setReady(true)
    }

    void load()
  }, [])

  const setAndPersistCurrentState = async (nextState: PersistedCurrentState) => {
    setCurrentState(nextState)
    await saveCurrentState(nextState)
  }

  const changeTab = async (tab: AppTabId) => {
    setActiveTab(tab)
    await saveActivePopupTab(tab)
  }

  const tabItems = useMemo(
    () =>
      TAB_ORDER.map((tabId) => ({
        id: tabId,
        label: TAB_LABELS[tabId],
        icon: tabIconMap[tabId]
      })),
    []
  )

  if (!ready) {
    return (
      <div className="flex min-h-[200px] items-center justify-center p-4 text-sm text-slate-600">
        Loading Heta workspace...
      </div>
    )
  }

  return (
    <main className="p-3">
      <div className="space-y-3">
        <header className="rounded-xl border border-[var(--heta-border)] bg-white/75 p-3 shadow-soft backdrop-blur-sm">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-base font-black tracking-tight text-slate-800">{APP_NAME}</h1>
            <Badge className="bg-cyan-100 text-cyan-700">Plasmo + TS</Badge>
          </div>
          <p className="mt-1 text-xs text-slate-500">{APP_DESCRIPTION}</p>
        </header>

        <Tabs
          activeTab={activeTab}
          items={tabItems}
          onChange={(tab) => {
            void changeTab(tab)
          }}
        />

        <section className="space-y-2 pb-1">
          {activeTab === APP_TABS.BATCH_URL ? (
            <BatchUrlFeature
              onChange={(batchUrl) =>
                setAndPersistCurrentState({
                  ...currentState,
                  batchUrl
                })
              }
              value={currentState.batchUrl}
            />
          ) : null}

          {activeTab === APP_TABS.EXTRACTOR ? (
            <ExtractorFeature
              exportFormat={currentState.exportFormat}
              onExportFormatChange={(exportFormat) =>
                setAndPersistCurrentState({
                  ...currentState,
                  exportFormat
                })
              }
            />
          ) : null}

          {activeTab === APP_TABS.BLOCK_SITE ? (
            <BlockSiteFeature
              onChange={(blockedDomains) =>
                setAndPersistCurrentState({
                  ...currentState,
                  blockedDomains
                })
              }
              value={currentState.blockedDomains}
            />
          ) : null}

          {activeTab === APP_TABS.REDIRECT ? (
            <RedirectFeature
              onChange={(redirectRules) =>
                setAndPersistCurrentState({
                  ...currentState,
                  redirectRules
                })
              }
              value={currentState.redirectRules}
            />
          ) : null}

          {activeTab === APP_TABS.INSTANCE ? <InstancesFeature /> : null}

          {activeTab === APP_TABS.PROFILES ? (
            <ProfilesFeature
              currentState={currentState}
              onLoadProfile={(profileData) =>
                setAndPersistCurrentState(normalizeProfileState(profileData))
              }
            />
          ) : null}

          {activeTab === APP_TABS.URL_EDITOR ? <UrlEditorFeature /> : null}
        </section>
      </div>
    </main>
  )
}
