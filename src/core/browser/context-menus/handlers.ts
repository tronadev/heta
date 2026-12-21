import { APP_TABS } from "../../constants/tabs"
import {
  getInstances,
  getLinkedContextMenuInstanceId,
  saveInstances
} from "../../storage/stateStore"
import type { InstanceRecord } from "../../types"
import { toIsoNow } from "../../utils/date"
import {
  openProtectedTab,
  protectCurrentTab,
  unprotectTab
} from "../freezeTabDnr"
import { openPopupWithNavigation } from "../navigation"
import { getActiveTab } from "../tabsApi"
import { updateContextMenus } from "./builder"
import {
  MENU_ADD_TAB,
  MENU_OPEN_POPUP,
  MENU_OPEN_SELECTION_ANTI_REDIRECT,
  MENU_OPEN_SELECTION_CUSTOMIZE,
  MENU_OPEN_SELECTION_FREEZE,
  MENU_OPEN_URL_ANTI_REDIRECT,
  MENU_OPEN_URL_CUSTOMIZE,
  MENU_OPEN_URL_FREEZE,
  MENU_POP_TAB,
  MENU_PROTECT_CURRENT_ANTI_REDIRECT,
  MENU_PROTECT_CURRENT_FREEZE,
  MENU_PROTECT_CURRENT_UNPROTECT,
  MENU_PUSH_TAB
} from "./constants"
import { getSelectedOrAnchorUrl } from "./debugState"

const resolveTargetUrl = async (
  info: chrome.contextMenus.OnClickData,
  tab?: chrome.tabs.Tab
): Promise<string> => {
  let rawUrl =
    info.linkUrl ||
    info.srcUrl ||
    info.pageUrl ||
    info.frameUrl ||
    tab?.url ||
    ""

  if (!rawUrl && tab?.id) {
    try {
      const currentTab = await chrome.tabs.get(tab.id)
      rawUrl = currentTab?.url || ""
    } catch {
      // ignore
    }
  }

  if (!rawUrl) {
    const active = await getActiveTab()
    rawUrl = active?.url || ""
  }

  return rawUrl
}

const addOrPushToLinkedInstance = async (
  linkedInstanceId: string,
  rawUrl: string,
  tab: chrome.tabs.Tab | undefined,
  closeAfterAdd: boolean
): Promise<void> => {
  const instances = await getInstances()
  const target = instances.find((i: InstanceRecord) => i.id === linkedInstanceId)
  if (!target) return

  const active = tab || (await getActiveTab())
  const urlToSave = rawUrl || active?.url || ""
  const titleToSave = active?.title || urlToSave
  if (!urlToSave || !urlToSave.startsWith("http")) return

  target.tabs = [
    {
      title: titleToSave,
      url: urlToSave,
      groupId:
        active?.groupId !== undefined && active?.groupId !== -1
          ? active.groupId
          : null
    },
    ...target.tabs
  ]
  const now = toIsoNow()
  target.modifiedAt = now
  target.lastSavedAt = now
  await saveInstances(instances)

  if (closeAfterAdd && active?.id) {
    try {
      await chrome.tabs.remove(active.id)
    } catch {
      // ignore
    }
  }

  await updateContextMenus()
}

const handlePopFromLinkedInstance = async (
  linkedInstanceId: string
): Promise<void> => {
  const instances = await getInstances()
  const target = instances.find((i: InstanceRecord) => i.id === linkedInstanceId)
  if (!target || target.tabs.length === 0) return

  const [poppedTab, ...remaining] = target.tabs
  target.tabs = remaining
  target.modifiedAt = toIsoNow()
  await saveInstances(instances)

  try {
    if (typeof chrome !== "undefined" && chrome.tabs?.create) {
      await chrome.tabs.create({ url: poppedTab.url, active: true })
    }
  } catch {
    // ignore
  }

  await updateContextMenus()
}

const handleInstanceMenuAction = async (
  menuItemId: string | number,
  linkedInstanceId: string | null,
  rawUrl: string,
  tab?: chrome.tabs.Tab
): Promise<boolean> => {
  if (!linkedInstanceId) {
    return (
      menuItemId === MENU_ADD_TAB ||
      menuItemId === MENU_PUSH_TAB ||
      menuItemId === MENU_POP_TAB
    )
  }

  switch (menuItemId) {
    case MENU_ADD_TAB:
      await addOrPushToLinkedInstance(linkedInstanceId, rawUrl, tab, false)
      return true
    case MENU_PUSH_TAB:
      await addOrPushToLinkedInstance(linkedInstanceId, rawUrl, tab, true)
      return true
    case MENU_POP_TAB:
      await handlePopFromLinkedInstance(linkedInstanceId)
      return true
    default:
      return false
  }
}

const handleProtectionMenuAction = async (
  menuItemId: string | number,
  info: chrome.contextMenus.OnClickData,
  rawUrl: string,
  tab?: chrome.tabs.Tab
): Promise<boolean> => {
  switch (menuItemId) {
    // 1. Protect current tab actions
    case MENU_PROTECT_CURRENT_FREEZE: {
      const active = tab || (await getActiveTab())
      const tabId = active?.id
      const currentUrl = active?.url || ""
      if (tabId && currentUrl && currentUrl.startsWith("http")) {
        await protectCurrentTab(
          tabId,
          currentUrl,
          active?.title || "",
          "freeze"
        )
      }
      return true
    }
    case MENU_PROTECT_CURRENT_ANTI_REDIRECT: {
      const active = tab || (await getActiveTab())
      const tabId = active?.id
      const currentUrl = active?.url || ""
      if (tabId && currentUrl && currentUrl.startsWith("http")) {
        await protectCurrentTab(
          tabId,
          currentUrl,
          active?.title || "",
          "anti-redirect"
        )
      }
      return true
    }
    case MENU_PROTECT_CURRENT_UNPROTECT: {
      const active = tab || (await getActiveTab())
      const tabId = active?.id
      if (tabId) {
        await unprotectTab(tabId)
      }
      return true
    }

    // 2. Open URL in new protected tab (link / media)
    case MENU_OPEN_URL_FREEZE: {
      const targetUrl = info.linkUrl || info.srcUrl || rawUrl
      if (targetUrl && targetUrl.startsWith("http")) {
        await openProtectedTab(targetUrl, "freeze")
      }
      return true
    }
    case MENU_OPEN_URL_ANTI_REDIRECT: {
      const targetUrl = info.linkUrl || info.srcUrl || rawUrl
      if (targetUrl && targetUrl.startsWith("http")) {
        await openProtectedTab(targetUrl, "anti-redirect")
      }
      return true
    }
    case MENU_OPEN_URL_CUSTOMIZE: {
      const targetUrl = info.linkUrl || info.srcUrl || rawUrl
      await openPopupWithNavigation({
        tabId: APP_TABS.FREEZE_TAB,
        mode: "active-tab",
        pendingUrl: targetUrl
      })
      return true
    }

    // 3. Open selected URL in new protected tab (selection or anchor text URL)
    case MENU_OPEN_SELECTION_FREEZE: {
      const targetUrl = getSelectedOrAnchorUrl(info, tab)
      if (targetUrl && targetUrl.startsWith("http")) {
        await openProtectedTab(targetUrl, "freeze")
      }
      return true
    }
    case MENU_OPEN_SELECTION_ANTI_REDIRECT: {
      const targetUrl = getSelectedOrAnchorUrl(info, tab)
      if (targetUrl && targetUrl.startsWith("http")) {
        await openProtectedTab(targetUrl, "anti-redirect")
      }
      return true
    }
    case MENU_OPEN_SELECTION_CUSTOMIZE: {
      const targetUrl = getSelectedOrAnchorUrl(info, tab)
      await openPopupWithNavigation({
        tabId: APP_TABS.FREEZE_TAB,
        mode: "active-tab",
        pendingUrl: targetUrl || undefined
      })
      return true
    }

    default:
      return false
  }
}

/**
 * Handle clicks on context menu items
 */
export const handleContextMenuClick = async (
  info: chrome.contextMenus.OnClickData,
  tab?: chrome.tabs.Tab
): Promise<void> => {
  const rawUrl = await resolveTargetUrl(info, tab)
  const linkedInstanceId = await getLinkedContextMenuInstanceId()

  if (
    await handleInstanceMenuAction(
      info.menuItemId,
      linkedInstanceId,
      rawUrl,
      tab
    )
  ) {
    return
  }

  if (await handleProtectionMenuAction(info.menuItemId, info, rawUrl, tab)) {
    return
  }

  if (info.menuItemId === MENU_OPEN_POPUP) {
    await openPopupWithNavigation()
  }
}
