import { APP_TABS } from "../constants/tabs"
import {
  getInstances,
  getLinkedContextMenuInstanceId,
  saveActivePopupTab,
  saveInstances,
  savePendingProtectedUrl
} from "../storage/stateStore"
import type { InstanceRecord } from "../types"
import { toIsoNow } from "../utils/date"
import { openProtectedTab } from "./freezeTabDnr"
import { getActiveTab } from "./tabsApi"

const PARENT_MENU_ID = "heta_root"
const MENU_ADD_TAB = "heta_instance_add"
const MENU_PUSH_TAB = "heta_instance_push"
const MENU_POP_TAB = "heta_instance_pop"
const MENU_SEPARATOR_1 = "heta_sep_1"

const MENU_FREEZE_OPEN = "heta_freeze_open"
const MENU_ANTI_REDIRECT_OPEN = "heta_anti_redirect_open"
const MENU_CUSTOMIZE_PROTECTED_OPEN = "heta_freeze_customize_open"
const MENU_SEPARATOR_2 = "heta_sep_2"

const MENU_SELECTED_FREEZE_OPEN = "heta_selected_freeze_open"
const MENU_SELECTED_ANTI_REDIRECT_OPEN = "heta_selected_anti_redirect_open"
const MENU_SELECTED_CUSTOMIZE_OPEN = "heta_selected_customize_open"
const MENU_SEPARATOR_3 = "heta_sep_3"

const MENU_OPEN_POPUP = "heta_open_popup"

const ALL_CONTEXTS: chrome.contextMenus.ContextType[] = [
  "page",
  "link",
  "selection",
  "image",
  "video",
  "audio",
  "frame"
]

const normalizeUrlString = (str: string): string => {
  const trimmed = str.trim()
  if (!trimmed) return ""
  if (!/^https?:\/\//i.test(trimmed)) {
    return `https://${trimmed}`
  }
  return trimmed
}

/**
 * Rebuild and sync browser context menus based on linked instance and tab protection actions
 */
export const updateContextMenus = async (): Promise<void> => {
  if (typeof chrome === "undefined" || !chrome.contextMenus) {
    return
  }

  try {
    await chrome.contextMenus.removeAll()

    const linkedInstanceId = await getLinkedContextMenuInstanceId()
    const instances = await getInstances()
    const linkedInstance = linkedInstanceId
      ? instances.find((inst: InstanceRecord) => inst.id === linkedInstanceId)
      : null

    // Create Root Menu Item
    chrome.contextMenus.create({
      id: PARENT_MENU_ID,
      title: "Heta - Tab Helper",
      contexts: ALL_CONTEXTS
    })

    // Section 1: Linked Instance Actions (if linked)
    if (linkedInstance) {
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

      chrome.contextMenus.create({
        id: MENU_SEPARATOR_1,
        parentId: PARENT_MENU_ID,
        type: "separator",
        contexts: ALL_CONTEXTS
      })
    }

    // Section 2: Tab Protection Quick Actions (Target Link or Active Page)
    chrome.contextMenus.create({
      id: MENU_FREEZE_OPEN,
      parentId: PARENT_MENU_ID,
      title: "Open in Freeze Mode",
      contexts: ALL_CONTEXTS
    })

    chrome.contextMenus.create({
      id: MENU_ANTI_REDIRECT_OPEN,
      parentId: PARENT_MENU_ID,
      title: "Open in Anti-Redirect Mode",
      contexts: ALL_CONTEXTS
    })

    chrome.contextMenus.create({
      id: MENU_CUSTOMIZE_PROTECTED_OPEN,
      parentId: PARENT_MENU_ID,
      title: "Customize & Open Protected...",
      contexts: ALL_CONTEXTS
    })

    chrome.contextMenus.create({
      id: MENU_SEPARATOR_2,
      parentId: PARENT_MENU_ID,
      type: "separator",
      contexts: ALL_CONTEXTS
    })

    // Section 3: Selected Text URL Protection (Only shown when text is highlighted/selected)
    chrome.contextMenus.create({
      id: MENU_SELECTED_FREEZE_OPEN,
      parentId: PARENT_MENU_ID,
      title: "Open Selected URL in Freeze Mode",
      contexts: ["selection"]
    })

    chrome.contextMenus.create({
      id: MENU_SELECTED_ANTI_REDIRECT_OPEN,
      parentId: PARENT_MENU_ID,
      title: "Open Selected URL in Anti-Redirect Mode",
      contexts: ["selection"]
    })

    chrome.contextMenus.create({
      id: MENU_SELECTED_CUSTOMIZE_OPEN,
      parentId: PARENT_MENU_ID,
      title: "Customize Selected URL...",
      contexts: ["selection"]
    })

    chrome.contextMenus.create({
      id: MENU_SEPARATOR_3,
      parentId: PARENT_MENU_ID,
      type: "separator",
      contexts: ["selection"]
    })

    // Section 4: Open Heta Popup
    chrome.contextMenus.create({
      id: MENU_OPEN_POPUP,
      parentId: PARENT_MENU_ID,
      title: "Open Heta Helper",
      contexts: ALL_CONTEXTS
    })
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
  let rawUrl = info.linkUrl || info.pageUrl || info.frameUrl || tab?.url || ""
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
        const target = instances.find((i: InstanceRecord) => i.id === linkedInstanceId)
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
        const target = instances.find((i: InstanceRecord) => i.id === linkedInstanceId)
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
        const target = instances.find((i: InstanceRecord) => i.id === linkedInstanceId)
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
    case MENU_FREEZE_OPEN: {
      if (rawUrl && rawUrl.startsWith("http")) {
        await openProtectedTab(rawUrl, "freeze")
      }
      break
    }
    case MENU_ANTI_REDIRECT_OPEN: {
      if (rawUrl && rawUrl.startsWith("http")) {
        await openProtectedTab(rawUrl, "anti-redirect")
      }
      break
    }
    case MENU_CUSTOMIZE_PROTECTED_OPEN: {
      if (rawUrl) {
        await savePendingProtectedUrl(rawUrl)
      }
      await saveActivePopupTab(APP_TABS.FREEZE_TAB)
      try {
        if (typeof chrome !== "undefined" && chrome.action?.openPopup) {
          await chrome.action.openPopup()
        }
      } catch {
        try {
          if (typeof chrome !== "undefined" && chrome.tabs?.create) {
            await chrome.tabs.create({
              url: chrome.runtime.getURL("popup.html")
            })
          }
        } catch {
          // ignore
        }
      }
      break
    }
    case MENU_SELECTED_FREEZE_OPEN: {
      const selectedUrl = normalizeUrlString(info.selectionText || "")
      if (selectedUrl && selectedUrl.startsWith("http")) {
        await openProtectedTab(selectedUrl, "freeze")
      }
      break
    }
    case MENU_SELECTED_ANTI_REDIRECT_OPEN: {
      const selectedUrl = normalizeUrlString(info.selectionText || "")
      if (selectedUrl && selectedUrl.startsWith("http")) {
        await openProtectedTab(selectedUrl, "anti-redirect")
      }
      break
    }
    case MENU_SELECTED_CUSTOMIZE_OPEN: {
      const selectedUrl = normalizeUrlString(info.selectionText || "")
      if (selectedUrl) {
        await savePendingProtectedUrl(selectedUrl)
      }
      await saveActivePopupTab(APP_TABS.FREEZE_TAB)
      try {
        if (typeof chrome !== "undefined" && chrome.action?.openPopup) {
          await chrome.action.openPopup()
        }
      } catch {
        try {
          if (typeof chrome !== "undefined" && chrome.tabs?.create) {
            await chrome.tabs.create({
              url: chrome.runtime.getURL("popup.html")
            })
          }
        } catch {
          // ignore
        }
      }
      break
    }
    case MENU_OPEN_POPUP: {
      try {
        if (typeof chrome !== "undefined" && chrome.action?.openPopup) {
          await chrome.action.openPopup()
        }
      } catch {
        // Fallback if openPopup is not supported in some context
        try {
          if (typeof chrome !== "undefined" && chrome.tabs?.create) {
            await chrome.tabs.create({
              url: chrome.runtime.getURL("popup.html")
            })
          }
        } catch {
          // ignore
        }
      }
      break
    }
  }
}
