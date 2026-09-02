import { APP_TABS } from "../constants/tabs"
import {
  getContextMenuSettings,
  getContextMenuUrlInfoEnabled,
  getInstances,
  getLinkedContextMenuInstanceId,
  saveInstances
} from "../storage/stateStore"
import type { InstanceRecord } from "../types"
import { toIsoNow } from "../utils/date"
import { formatDebugMenuTitle, isUrlText, normalizeUrl } from "../utils/url"
import {
  openProtectedTab,
  protectCurrentTab,
  unprotectTab
} from "./freezeTabDnr"
import { openPopupWithNavigation } from "./navigation"
import { getActiveTab } from "./tabsApi"

const PARENT_MENU_ID = "heta_root"

// Section 1: Linked Instance
const MENU_INSTANCE_ROOT = "heta_instance_root"
const MENU_ADD_TAB = "heta_instance_add"
const MENU_PUSH_TAB = "heta_instance_push"
const MENU_POP_TAB = "heta_instance_pop"
const MENU_SEPARATOR_1 = "heta_sep_1"

// Section 2: Tab Protection (Cascading sub-menus or flat sections)
// 1. Protect current tab
const MENU_PROTECT_CURRENT_ROOT = "heta_protect_current_root"
const MENU_PROTECT_CURRENT_FREEZE = "heta_protect_current_freeze"
const MENU_PROTECT_CURRENT_ANTI_REDIRECT = "heta_protect_current_anti_redirect"
const MENU_PROTECT_CURRENT_UNPROTECT = "heta_protect_current_unprotect"

// 2. Open URL in new protected tab (link / media)
const MENU_OPEN_URL_ROOT = "heta_open_url_root"
const MENU_OPEN_URL_FREEZE = "heta_open_url_freeze"
const MENU_OPEN_URL_ANTI_REDIRECT = "heta_open_url_anti_redirect"
const MENU_OPEN_URL_CUSTOMIZE = "heta_open_url_customize"

// 3. Open selected URL in new protected tab (selection or anchor text URL)
const MENU_OPEN_SELECTION_ROOT = "heta_open_selection_root"
const MENU_OPEN_SELECTION_FREEZE = "heta_open_selection_freeze"
const MENU_OPEN_SELECTION_ANTI_REDIRECT = "heta_open_selection_anti_redirect"
const MENU_OPEN_SELECTION_CUSTOMIZE = "heta_open_selection_customize"

const MENU_SEPARATOR_2 = "heta_sep_2"

// Section 3: Open Popup
const MENU_OPEN_POPUP = "heta_open_popup"

// Section 4: Debug Info (Detected URL and Selected URL, disabled / non-clickable)
const MENU_SEPARATOR_DEBUG = "heta_sep_debug"
const MENU_DEBUG_URL = "heta_debug_url"
const MENU_DEBUG_SELECTED = "heta_debug_selected"

const ALL_CONTEXTS: chrome.contextMenus.ContextType[] = [
  "page",
  "link",
  "selection",
  "image",
  "video",
  "audio",
  "frame"
]

const URL_CONTEXTS: chrome.contextMenus.ContextType[] = [
  "link",
  "image",
  "video",
  "audio"
]

const SELECTION_OR_LINK_CONTEXTS: chrome.contextMenus.ContextType[] = [
  "selection",
  "link"
]

// State to store clicked anchor details received from content script
let lastClickedAnchorInfo: {
  anchorText?: string
  linkUrl?: string
  selectedText?: string
  pageUrl?: string
  tabId?: number
  timestamp: number
} | null = null

export const setLastClickedAnchorInfo = (info: {
  anchorText?: string
  linkUrl?: string
  selectedText?: string
  pageUrl?: string
  tabId?: number
}): void => {
  lastClickedAnchorInfo = {
    ...info,
    timestamp: Date.now()
  }
}

export const getLastClickedAnchorInfo = () => {
  if (!lastClickedAnchorInfo) return null
  // Expire after 15 seconds
  if (Date.now() - lastClickedAnchorInfo.timestamp > 15000) {
    lastClickedAnchorInfo = null
    return null
  }
  return lastClickedAnchorInfo
}

/**
 * Dynamically update debug menu item titles on right-click if debug info is enabled
 */
export const updateContextMenuDebugInfo = async (info: {
  anchorText?: string
  linkUrl?: string
  selectedText?: string
  pageUrl?: string
  tabId?: number
}): Promise<void> => {
  setLastClickedAnchorInfo(info)

  const showDebugInfo = await getContextMenuUrlInfoEnabled()
  if (
    !showDebugInfo ||
    typeof chrome === "undefined" ||
    !chrome.contextMenus?.update
  ) {
    return
  }

  try {
    const targetUrl = info.linkUrl || info.pageUrl || ""
    const selectedUrl = info.selectedText || info.anchorText || ""

    chrome.contextMenus.update(MENU_DEBUG_URL, {
      title: formatDebugMenuTitle("URL", targetUrl)
    })

    chrome.contextMenus.update(MENU_DEBUG_SELECTED, {
      title: formatDebugMenuTitle("Selected", selectedUrl)
    })
  } catch {
    // Ignore if menu items don't exist yet
  }
}

/**
 * Extracts target URL from either user selection text or right-clicked anchor text
 */
const getSelectedOrAnchorUrl = (
  info: chrome.contextMenus.OnClickData,
  tab?: chrome.tabs.Tab
): string | null => {
  // 1. If explicit selection text
  const selection = info.selectionText?.trim() || ""
  if (selection && isUrlText(selection)) {
    return normalizeUrl(selection)
  }

  // 2. If clicked on a hyperlink where the displayed text is a URL
  const anchorInfo = getLastClickedAnchorInfo()
  if (anchorInfo && anchorInfo.anchorText && isUrlText(anchorInfo.anchorText)) {
    if (!anchorInfo.tabId || !tab?.id || anchorInfo.tabId === tab.id) {
      return normalizeUrl(anchorInfo.anchorText)
    }
  }

  // 3. Fallback: if selection itself is available and starts with http
  if (
    selection &&
    (selection.startsWith("http://") || selection.startsWith("https://"))
  ) {
    return normalizeUrl(selection)
  }

  return null
}

/**
 * Rebuild and sync browser context menus based on linked instance, tab protection, and settings
 */
/**
 * Rebuild and sync browser context menus based on linked instance, tab protection, and settings
 */
export const updateContextMenus = async (): Promise<void> => {
  if (typeof chrome === "undefined" || !chrome.contextMenus) {
    return
  }

  try {
    await chrome.contextMenus.removeAll()

    const settings = await getContextMenuSettings()
    const linkedInstanceId = await getLinkedContextMenuInstanceId()
    const instances = await getInstances()
    const linkedInstance = linkedInstanceId
      ? instances.find((inst: InstanceRecord) => inst.id === linkedInstanceId)
      : null

    const showDebugInfo = await getContextMenuUrlInfoEnabled()

    // Create Root Menu Item
    chrome.contextMenus.create({
      id: PARENT_MENU_ID,
      title: "Heta - Tab Helper",
      contexts: ALL_CONTEXTS
    })

    // Section 1: Linked Instance Actions (if linked)
    if (linkedInstance) {
      if (settings.instanceSection === "cascading") {
        chrome.contextMenus.create({
          id: MENU_INSTANCE_ROOT,
          parentId: PARENT_MENU_ID,
          title: `"${linkedInstance.name}" instance`,
          contexts: ALL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_ADD_TAB,
          parentId: MENU_INSTANCE_ROOT,
          title: "Add tab (Keep tab)",
          contexts: ALL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_PUSH_TAB,
          parentId: MENU_INSTANCE_ROOT,
          title: "Push tab (Add & close)",
          contexts: ALL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_POP_TAB,
          parentId: MENU_INSTANCE_ROOT,
          title: `Pop tab (${linkedInstance.tabs.length} tabs)`,
          contexts: ALL_CONTEXTS
        })
      } else {
        // Flat mode (default)
        chrome.contextMenus.create({
          id: MENU_ADD_TAB,
          parentId: PARENT_MENU_ID,
          title: `Add to "${linkedInstance.name}" (Keep tab)`,
          contexts: ALL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_PUSH_TAB,
          parentId: PARENT_MENU_ID,
          title: `Push to "${linkedInstance.name}" (Add & close)`,
          contexts: ALL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_POP_TAB,
          parentId: PARENT_MENU_ID,
          title: `Pop tab from "${linkedInstance.name}" (${linkedInstance.tabs.length} tabs)`,
          contexts: ALL_CONTEXTS
        })
      }

      chrome.contextMenus.create({
        id: MENU_SEPARATOR_1,
        parentId: PARENT_MENU_ID,
        type: "separator",
        contexts: ALL_CONTEXTS
      })
    }

    // Section 2: Tab Protection (Cascading / Flat / Hidden)
    const isAllCascading =
      settings.protectCurrentTab === "cascading" &&
      (settings.openUrl === "cascading" || settings.openUrl === "hidden") &&
      (settings.openSelection === "cascading" || settings.openSelection === "hidden")

    if (isAllCascading) {
      // Clean unified block when all are cascading
      // 1. Protect current tab
      chrome.contextMenus.create({
        id: MENU_PROTECT_CURRENT_ROOT,
        parentId: PARENT_MENU_ID,
        title: "Protect current tab",
        contexts: ALL_CONTEXTS
      })

      chrome.contextMenus.create({
        id: MENU_PROTECT_CURRENT_FREEZE,
        parentId: MENU_PROTECT_CURRENT_ROOT,
        title: "Freeze Mode",
        contexts: ALL_CONTEXTS
      })

      chrome.contextMenus.create({
        id: MENU_PROTECT_CURRENT_ANTI_REDIRECT,
        parentId: MENU_PROTECT_CURRENT_ROOT,
        title: "Anti-Redirect Mode",
        contexts: ALL_CONTEXTS
      })

      chrome.contextMenus.create({
        id: MENU_PROTECT_CURRENT_UNPROTECT,
        parentId: MENU_PROTECT_CURRENT_ROOT,
        title: "Unprotect Tab (Turn Off)",
        contexts: ALL_CONTEXTS
      })

      // 2. Open URL in new protected tab
      if (settings.openUrl === "cascading") {
        chrome.contextMenus.create({
          id: MENU_OPEN_URL_ROOT,
          parentId: PARENT_MENU_ID,
          title: "Open URL in new protected tab",
          contexts: URL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_URL_FREEZE,
          parentId: MENU_OPEN_URL_ROOT,
          title: "Freeze Mode",
          contexts: URL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_URL_ANTI_REDIRECT,
          parentId: MENU_OPEN_URL_ROOT,
          title: "Anti-Redirect Mode",
          contexts: URL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_URL_CUSTOMIZE,
          parentId: MENU_OPEN_URL_ROOT,
          title: "Customize & Open...",
          contexts: URL_CONTEXTS
        })
      }

      // 3. Open selected URL in new protected tab
      if (settings.openSelection === "cascading") {
        chrome.contextMenus.create({
          id: MENU_OPEN_SELECTION_ROOT,
          parentId: PARENT_MENU_ID,
          title: "Open selected URL in new protected tab",
          contexts: SELECTION_OR_LINK_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_SELECTION_FREEZE,
          parentId: MENU_OPEN_SELECTION_ROOT,
          title: "Freeze Mode",
          contexts: SELECTION_OR_LINK_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_SELECTION_ANTI_REDIRECT,
          parentId: MENU_OPEN_SELECTION_ROOT,
          title: "Anti-Redirect Mode",
          contexts: SELECTION_OR_LINK_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_SELECTION_CUSTOMIZE,
          parentId: MENU_OPEN_SELECTION_ROOT,
          title: "Customize & Open...",
          contexts: SELECTION_OR_LINK_CONTEXTS
        })
      }

      chrome.contextMenus.create({
        id: MENU_SEPARATOR_2,
        parentId: PARENT_MENU_ID,
        type: "separator",
        contexts: ALL_CONTEXTS
      })
    } else {
      // Mixed mode: Each group forms its own distinct section separated by dividers
      // 1. Protect current tab
      if (settings.protectCurrentTab === "cascading") {
        chrome.contextMenus.create({
          id: MENU_PROTECT_CURRENT_ROOT,
          parentId: PARENT_MENU_ID,
          title: "Protect current tab",
          contexts: ALL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_PROTECT_CURRENT_FREEZE,
          parentId: MENU_PROTECT_CURRENT_ROOT,
          title: "Freeze Mode",
          contexts: ALL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_PROTECT_CURRENT_ANTI_REDIRECT,
          parentId: MENU_PROTECT_CURRENT_ROOT,
          title: "Anti-Redirect Mode",
          contexts: ALL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_PROTECT_CURRENT_UNPROTECT,
          parentId: MENU_PROTECT_CURRENT_ROOT,
          title: "Unprotect Tab (Turn Off)",
          contexts: ALL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: "heta_sep_protect_cascading",
          parentId: PARENT_MENU_ID,
          type: "separator",
          contexts: ALL_CONTEXTS
        })
      } else {
        // Flat mode
        chrome.contextMenus.create({
          id: MENU_PROTECT_CURRENT_FREEZE,
          parentId: PARENT_MENU_ID,
          title: "Protect current tab > Freeze Mode",
          contexts: ALL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_PROTECT_CURRENT_ANTI_REDIRECT,
          parentId: PARENT_MENU_ID,
          title: "Protect current tab > Anti-Redirect Mode",
          contexts: ALL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_PROTECT_CURRENT_UNPROTECT,
          parentId: PARENT_MENU_ID,
          title: "Protect current tab > Unprotect Tab",
          contexts: ALL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: "heta_sep_protect_flat",
          parentId: PARENT_MENU_ID,
          type: "separator",
          contexts: ALL_CONTEXTS
        })
      }

      // 2. Open URL in new protected tab
      if (settings.openUrl === "cascading") {
        chrome.contextMenus.create({
          id: MENU_OPEN_URL_ROOT,
          parentId: PARENT_MENU_ID,
          title: "Open URL in new protected tab",
          contexts: URL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_URL_FREEZE,
          parentId: MENU_OPEN_URL_ROOT,
          title: "Freeze Mode",
          contexts: URL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_URL_ANTI_REDIRECT,
          parentId: MENU_OPEN_URL_ROOT,
          title: "Anti-Redirect Mode",
          contexts: URL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_URL_CUSTOMIZE,
          parentId: MENU_OPEN_URL_ROOT,
          title: "Customize & Open...",
          contexts: URL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: "heta_sep_open_url_cascading",
          parentId: PARENT_MENU_ID,
          type: "separator",
          contexts: URL_CONTEXTS
        })
      } else if (settings.openUrl === "flat") {
        chrome.contextMenus.create({
          id: MENU_OPEN_URL_FREEZE,
          parentId: PARENT_MENU_ID,
          title: "Open URL in new protected tab > Freeze Mode",
          contexts: URL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_URL_ANTI_REDIRECT,
          parentId: PARENT_MENU_ID,
          title: "Open URL in new protected tab > Anti-Redirect Mode",
          contexts: URL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_URL_CUSTOMIZE,
          parentId: PARENT_MENU_ID,
          title: "Open URL in new protected tab > Customize & Open...",
          contexts: URL_CONTEXTS
        })

        chrome.contextMenus.create({
          id: "heta_sep_open_url_flat",
          parentId: PARENT_MENU_ID,
          type: "separator",
          contexts: URL_CONTEXTS
        })
      }

      // 3. Open selected URL in new protected tab
      if (settings.openSelection === "cascading") {
        chrome.contextMenus.create({
          id: MENU_OPEN_SELECTION_ROOT,
          parentId: PARENT_MENU_ID,
          title: "Open selected URL in new protected tab",
          contexts: SELECTION_OR_LINK_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_SELECTION_FREEZE,
          parentId: MENU_OPEN_SELECTION_ROOT,
          title: "Freeze Mode",
          contexts: SELECTION_OR_LINK_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_SELECTION_ANTI_REDIRECT,
          parentId: MENU_OPEN_SELECTION_ROOT,
          title: "Anti-Redirect Mode",
          contexts: SELECTION_OR_LINK_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_SELECTION_CUSTOMIZE,
          parentId: MENU_OPEN_SELECTION_ROOT,
          title: "Customize & Open...",
          contexts: SELECTION_OR_LINK_CONTEXTS
        })

        chrome.contextMenus.create({
          id: "heta_sep_open_selection_cascading",
          parentId: PARENT_MENU_ID,
          type: "separator",
          contexts: SELECTION_OR_LINK_CONTEXTS
        })
      } else if (settings.openSelection === "flat") {
        chrome.contextMenus.create({
          id: MENU_OPEN_SELECTION_FREEZE,
          parentId: PARENT_MENU_ID,
          title: "Open selected URL in new protected tab > Freeze Mode",
          contexts: SELECTION_OR_LINK_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_SELECTION_ANTI_REDIRECT,
          parentId: PARENT_MENU_ID,
          title: "Open selected URL in new protected tab > Anti-Redirect Mode",
          contexts: SELECTION_OR_LINK_CONTEXTS
        })

        chrome.contextMenus.create({
          id: MENU_OPEN_SELECTION_CUSTOMIZE,
          parentId: PARENT_MENU_ID,
          title: "Open selected URL in new protected tab > Customize & Open...",
          contexts: SELECTION_OR_LINK_CONTEXTS
        })

        chrome.contextMenus.create({
          id: "heta_sep_open_selection_flat",
          parentId: PARENT_MENU_ID,
          type: "separator",
          contexts: SELECTION_OR_LINK_CONTEXTS
        })
      }

      // Final divider before "Open Heta Helper"
      chrome.contextMenus.create({
        id: MENU_SEPARATOR_2,
        parentId: PARENT_MENU_ID,
        type: "separator",
        contexts: ALL_CONTEXTS
      })
    }

    // Section 3: Open Heta Popup
    chrome.contextMenus.create({
      id: MENU_OPEN_POPUP,
      parentId: PARENT_MENU_ID,
      title: "Open Heta Helper",
      contexts: ALL_CONTEXTS
    })

    // Section 4: Detected URL Info (when enabled in Settings, non-clickable)
    if (showDebugInfo) {
      chrome.contextMenus.create({
        id: MENU_SEPARATOR_DEBUG,
        parentId: PARENT_MENU_ID,
        type: "separator",
        contexts: ALL_CONTEXTS
      })

      const targetUrl =
        lastClickedAnchorInfo?.linkUrl || lastClickedAnchorInfo?.pageUrl || ""
      const selectedUrl =
        lastClickedAnchorInfo?.selectedText ||
        lastClickedAnchorInfo?.anchorText ||
        ""

      chrome.contextMenus.create({
        id: MENU_DEBUG_URL,
        parentId: PARENT_MENU_ID,
        title: formatDebugMenuTitle("URL", targetUrl),
        enabled: false,
        contexts: ALL_CONTEXTS
      })

      chrome.contextMenus.create({
        id: MENU_DEBUG_SELECTED,
        parentId: PARENT_MENU_ID,
        title: formatDebugMenuTitle("Selected", selectedUrl),
        enabled: false,
        contexts: ALL_CONTEXTS
      })
    }
  } catch (error) {
    console.error("Failed to update context menus", error)
  }
}

/**
 * Handle clicks on context menu items
 */
export const handleContextMenuClick = async (
  info: chrome.contextMenus.OnClickData,
  tab?: chrome.tabs.Tab
): Promise<void> => {
  // Determine url from tab or context info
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

  const linkedInstanceId = await getLinkedContextMenuInstanceId()

  switch (info.menuItemId) {
    case MENU_ADD_TAB: {
      if (linkedInstanceId) {
        const instances = await getInstances()
        const target = instances.find(
          (i: InstanceRecord) => i.id === linkedInstanceId
        )
        if (target) {
          const active = tab || (await getActiveTab())
          const urlToSave = rawUrl || active?.url || ""
          const titleToSave = active?.title || urlToSave
          if (urlToSave && urlToSave.startsWith("http")) {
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
            await updateContextMenus()
          }
        }
      }
      break
    }
    case MENU_PUSH_TAB: {
      if (linkedInstanceId) {
        const instances = await getInstances()
        const target = instances.find(
          (i: InstanceRecord) => i.id === linkedInstanceId
        )
        if (target) {
          const active = tab || (await getActiveTab())
          const urlToSave = rawUrl || active?.url || ""
          const titleToSave = active?.title || urlToSave
          if (urlToSave && urlToSave.startsWith("http")) {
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

            if (active?.id) {
              try {
                await chrome.tabs.remove(active.id)
              } catch {
                // ignore
              }
            }

            await updateContextMenus()
          }
        }
      }
      break
    }
    case MENU_POP_TAB: {
      if (linkedInstanceId) {
        const instances = await getInstances()
        const target = instances.find(
          (i: InstanceRecord) => i.id === linkedInstanceId
        )
        if (target && target.tabs.length > 0) {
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
      }
      break
    }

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
      break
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
      break
    }
    case MENU_PROTECT_CURRENT_UNPROTECT: {
      const active = tab || (await getActiveTab())
      const tabId = active?.id
      if (tabId) {
        await unprotectTab(tabId)
      }
      break
    }

    // 2. Open URL in new protected tab (link / media)
    case MENU_OPEN_URL_FREEZE: {
      const targetUrl = info.linkUrl || info.srcUrl || rawUrl
      if (targetUrl && targetUrl.startsWith("http")) {
        await openProtectedTab(targetUrl, "freeze")
      }
      break
    }
    case MENU_OPEN_URL_ANTI_REDIRECT: {
      const targetUrl = info.linkUrl || info.srcUrl || rawUrl
      if (targetUrl && targetUrl.startsWith("http")) {
        await openProtectedTab(targetUrl, "anti-redirect")
      }
      break
    }
    case MENU_OPEN_URL_CUSTOMIZE: {
      const targetUrl = info.linkUrl || info.srcUrl || rawUrl
      await openPopupWithNavigation({
        tabId: APP_TABS.FREEZE_TAB,
        mode: "active-tab",
        pendingUrl: targetUrl
      })
      break
    }

    // 3. Open selected URL in new protected tab (selection or anchor text URL)
    case MENU_OPEN_SELECTION_FREEZE: {
      const targetUrl = getSelectedOrAnchorUrl(info, tab)
      if (targetUrl && targetUrl.startsWith("http")) {
        await openProtectedTab(targetUrl, "freeze")
      }
      break
    }
    case MENU_OPEN_SELECTION_ANTI_REDIRECT: {
      const targetUrl = getSelectedOrAnchorUrl(info, tab)
      if (targetUrl && targetUrl.startsWith("http")) {
        await openProtectedTab(targetUrl, "anti-redirect")
      }
      break
    }
    case MENU_OPEN_SELECTION_CUSTOMIZE: {
      const targetUrl = getSelectedOrAnchorUrl(info, tab)
      await openPopupWithNavigation({
        tabId: APP_TABS.FREEZE_TAB,
        mode: "active-tab",
        pendingUrl: targetUrl || undefined
      })
      break
    }

    // Section 3: Open Popup
    case MENU_OPEN_POPUP: {
      await openPopupWithNavigation()
      break
    }
  }
}
