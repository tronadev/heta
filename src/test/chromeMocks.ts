import { vi } from "vitest"

export const DNR_RULE_ACTION_TYPE = {
  BLOCK: "block",
  REDIRECT: "redirect",
  ALLOW: "allow",
  UPGRADE_SCHEME: "upgradeScheme",
  MODIFY_HEADERS: "modifyHeaders",
  ALLOW_ALL_REQUESTS: "allowAllRequests"
} as const

export const DNR_RESOURCE_TYPE = {
  MAIN_FRAME: "main_frame",
  SUB_FRAME: "sub_frame",
  STYLESHEET: "stylesheet",
  SCRIPT: "script",
  IMAGE: "image",
  FONT: "font",
  OBJECT: "object",
  XMLHTTPREQUEST: "xmlhttprequest",
  PING: "ping",
  CSP_REPORT: "csp_report",
  MEDIA: "media",
  WEBSOCKET: "websocket",
  OTHER: "other"
} as const

export function createMockDnrApi(
  initialDynamic: chrome.declarativeNetRequest.Rule[] = [],
  initialSession: chrome.declarativeNetRequest.Rule[] = []
) {
  let dynamicRules = [...initialDynamic]
  let sessionRules = [...initialSession]

  const getDynamicRules = vi.fn(async () => [...dynamicRules])
  const updateDynamicRules = vi.fn(
    async ({
      removeRuleIds = [],
      addRules = []
    }: chrome.declarativeNetRequest.UpdateRuleOptions) => {
      const removeSet = new Set(removeRuleIds)
      dynamicRules = [
        ...dynamicRules.filter((rule) => !removeSet.has(rule.id)),
        ...addRules
      ]
    }
  )

  const getSessionRules = vi.fn(async () => [...sessionRules])
  const updateSessionRules = vi.fn(
    async ({
      removeRuleIds = [],
      addRules = []
    }: chrome.declarativeNetRequest.UpdateRuleOptions) => {
      const removeSet = new Set(removeRuleIds)
      sessionRules = [
        ...sessionRules.filter((rule) => !removeSet.has(rule.id)),
        ...addRules
      ]
    }
  )

  return {
    api: {
      RuleActionType: DNR_RULE_ACTION_TYPE,
      ResourceType: DNR_RESOURCE_TYPE,
      getDynamicRules,
      updateDynamicRules,
      getSessionRules,
      updateSessionRules
    },
    getDynamicRulesSnapshot: () => [...dynamicRules],
    getSessionRulesSnapshot: () => [...sessionRules]
  }
}

export function createMockActionApi() {
  const badges = new Map<number | string, { text?: string; color?: string }>()

  const getEntry = (tabId?: number) => {
    const key = tabId ?? "global"
    const existing = badges.get(key) ?? {}
    badges.set(key, existing)
    return existing
  }

  return {
    api: {
      setBadgeText: vi.fn(
        async (details: chrome.action.BadgeTextDetails) => {
          getEntry(details.tabId).text = details.text
        }
      ),
      setBadgeBackgroundColor: vi.fn(
        async (details: chrome.action.BadgeColorDetails) => {
          getEntry(details.tabId).color =
            typeof details.color === "string"
              ? details.color
              : details.color.join(",")
        }
      ),
      openPopup: vi.fn(async () => {})
    },
    badges
  }
}

type BeforeNavigateDetails = Parameters<
  Parameters<typeof chrome.webNavigation.onBeforeNavigate.addListener>[0]
>[0]
type BeforeNavigateListener = (
  details: BeforeNavigateDetails
) => void | Promise<void>

type CommittedDetails = Parameters<
  Parameters<typeof chrome.webNavigation.onCommitted.addListener>[0]
>[0]
type CommittedListener = (details: CommittedDetails) => void | Promise<void>

export function createMockWebNavigationApi() {
  const beforeNavigateListeners = new Set<BeforeNavigateListener>()
  const committedListeners = new Set<CommittedListener>()

  return {
    api: {
      onBeforeNavigate: {
        addListener: vi.fn((fn: BeforeNavigateListener) => {
          beforeNavigateListeners.add(fn)
        }),
        removeListener: vi.fn((fn: BeforeNavigateListener) => {
          beforeNavigateListeners.delete(fn)
        })
      },
      onCommitted: {
        addListener: vi.fn((fn: CommittedListener) => {
          committedListeners.add(fn)
        }),
        removeListener: vi.fn((fn: CommittedListener) => {
          committedListeners.delete(fn)
        })
      }
    },
    async triggerBeforeNavigate(
      details: Partial<BeforeNavigateDetails> & {
        tabId: number
        url: string
      }
    ) {
      const payload = {
        frameId: 0,
        parentFrameId: -1,
        processId: 0,
        timeStamp: Date.now(),
        documentLifecycle: "active" as const,
        frameType: "outermost_frame" as const,
        ...details
      }
      for (const listener of beforeNavigateListeners) {
        await listener(payload)
      }
    },
    async triggerCommitted(
      details: Partial<CommittedDetails> & {
        tabId: number
        url: string
      }
    ) {
      const payload: CommittedDetails = {
        frameId: 0,
        parentFrameId: -1,
        processId: 0,
        documentId: "doc-1",
        timeStamp: Date.now(),
        transitionType: "link",
        transitionQualifiers: [],
        documentLifecycle: "active",
        frameType: "outermost_frame",
        ...details
      }
      for (const listener of committedListeners) {
        await listener(payload)
      }
    }
  }
}

type ContextMenuClickListener = (
  info: chrome.contextMenus.OnClickData,
  tab?: chrome.tabs.Tab
) => void

export function createMockContextMenusApi() {
  const items: chrome.contextMenus.CreateProperties[] = []
  const listeners = new Set<ContextMenuClickListener>()

  return {
    api: {
      create: vi.fn((props: chrome.contextMenus.CreateProperties) => {
        items.push(props)
        return props.id ?? ""
      }),
      update: vi.fn(async () => {}),
      removeAll: vi.fn(async () => {
        items.length = 0
      }),
      onClicked: {
        addListener: vi.fn((fn: ContextMenuClickListener) => {
          listeners.add(fn)
        }),
        removeListener: vi.fn((fn: ContextMenuClickListener) => {
          listeners.delete(fn)
        })
      }
    },
    items,
    triggerClick(
      info: chrome.contextMenus.OnClickData,
      tab?: chrome.tabs.Tab
    ) {
      for (const listener of listeners) {
        listener(info, tab)
      }
    }
  }
}

export function createMockEvent<TArgs extends unknown[]>() {
  const listeners = new Set<(...args: TArgs) => unknown>()
  return {
    event: {
      addListener: vi.fn((fn: (...args: TArgs) => unknown) => {
        listeners.add(fn)
      }),
      removeListener: vi.fn((fn: (...args: TArgs) => unknown) => {
        listeners.delete(fn)
      })
    },
    emit(...args: TArgs) {
      return [...listeners].map((fn) => fn(...args))
    },
    listenerCount: () => listeners.size
  }
}
