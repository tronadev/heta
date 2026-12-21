import {
  getContextMenuSettings,
  getContextMenuUrlInfoEnabled,
  getInstances,
  getLinkedContextMenuInstanceId
} from "../../storage/stateStore"
import type { ContextMenuSettings, InstanceRecord } from "../../types"
import { formatDebugMenuTitle } from "../../utils/url"
import {
  ALL_CONTEXTS,
  MENU_ADD_TAB,
  MENU_DEBUG_SELECTED,
  MENU_DEBUG_URL,
  MENU_INSTANCE_ROOT,
  MENU_OPEN_POPUP,
  MENU_OPEN_SELECTION_ANTI_REDIRECT,
  MENU_OPEN_SELECTION_CUSTOMIZE,
  MENU_OPEN_SELECTION_FREEZE,
  MENU_OPEN_SELECTION_ROOT,
  MENU_OPEN_URL_ANTI_REDIRECT,
  MENU_OPEN_URL_CUSTOMIZE,
  MENU_OPEN_URL_FREEZE,
  MENU_OPEN_URL_ROOT,
  MENU_POP_TAB,
  MENU_PROTECT_CURRENT_ANTI_REDIRECT,
  MENU_PROTECT_CURRENT_FREEZE,
  MENU_PROTECT_CURRENT_ROOT,
  MENU_PROTECT_CURRENT_UNPROTECT,
  MENU_PUSH_TAB,
  MENU_SEPARATOR_1,
  MENU_SEPARATOR_2,
  MENU_SEPARATOR_DEBUG,
  PARENT_MENU_ID,
  SELECTION_OR_LINK_CONTEXTS,
  URL_CONTEXTS
} from "./constants"
import { getLastClickedAnchorInfo } from "./debugState"

interface MenuItemSpec {
  id: string
  title: string
  flatTitle?: string
}

interface MenuGroupOptions {
  rootId: string
  title: string
  contexts: chrome.contextMenus.ContextType[]
  mode: "cascading" | "flat" | "hidden"
  items: MenuItemSpec[]
  trailingSeparatorId?: string
}

const createSeparator = (
  id: string,
  contexts: chrome.contextMenus.ContextType[] = ALL_CONTEXTS
): void => {
  chrome.contextMenus.create({
    id,
    parentId: PARENT_MENU_ID,
    type: "separator",
    contexts
  })
}

const createMenuGroup = ({
  rootId,
  title,
  contexts,
  mode,
  items,
  trailingSeparatorId
}: MenuGroupOptions): void => {
  if (mode === "hidden") {
    return
  }

  if (mode === "cascading") {
    chrome.contextMenus.create({
      id: rootId,
      parentId: PARENT_MENU_ID,
      title,
      contexts
    })

    for (const item of items) {
      chrome.contextMenus.create({
        id: item.id,
        parentId: rootId,
        title: item.title,
        contexts
      })
    }
  } else {
    for (const item of items) {
      chrome.contextMenus.create({
        id: item.id,
        parentId: PARENT_MENU_ID,
        title: `${title} > ${item.flatTitle ?? item.title}`,
        contexts
      })
    }
  }

  if (trailingSeparatorId) {
    createSeparator(trailingSeparatorId, contexts)
  }
}

const createInstanceSection = (
  linkedInstance: InstanceRecord,
  mode: "cascading" | "flat"
): void => {
  const tabCountLabel = `(${linkedInstance.tabs.length} tabs)`

  if (mode === "cascading") {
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
      title: `Pop tab ${tabCountLabel}`,
      contexts: ALL_CONTEXTS
    })
  } else {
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
      title: `Pop tab from "${linkedInstance.name}" ${tabCountLabel}`,
      contexts: ALL_CONTEXTS
    })
  }

  createSeparator(MENU_SEPARATOR_1)
}

const createTabProtectionSection = (settings: ContextMenuSettings): void => {
  const isAllCascading =
    settings.protectCurrentTab === "cascading" &&
    (settings.openUrl === "cascading" || settings.openUrl === "hidden") &&
    (settings.openSelection === "cascading" ||
      settings.openSelection === "hidden")

  const protectMode: "cascading" | "flat" =
    settings.protectCurrentTab === "cascading" ? "cascading" : "flat"

  // 1. Protect current tab
  createMenuGroup({
    rootId: MENU_PROTECT_CURRENT_ROOT,
    title: "Protect current tab",
    contexts: ALL_CONTEXTS,
    mode: protectMode,
    items: [
      { id: MENU_PROTECT_CURRENT_FREEZE, title: "Freeze Mode" },
      { id: MENU_PROTECT_CURRENT_ANTI_REDIRECT, title: "Anti-Redirect Mode" },
      {
        id: MENU_PROTECT_CURRENT_UNPROTECT,
        title: "Unprotect Tab (Turn Off)",
        flatTitle: "Unprotect Tab"
      }
    ],
    trailingSeparatorId: isAllCascading
      ? undefined
      : `heta_sep_protect_${protectMode}`
  })

  // 2. Open URL in new protected tab
  createMenuGroup({
    rootId: MENU_OPEN_URL_ROOT,
    title: "Open URL in new protected tab",
    contexts: URL_CONTEXTS,
    mode: settings.openUrl,
    items: [
      { id: MENU_OPEN_URL_FREEZE, title: "Freeze Mode" },
      { id: MENU_OPEN_URL_ANTI_REDIRECT, title: "Anti-Redirect Mode" },
      { id: MENU_OPEN_URL_CUSTOMIZE, title: "Customize & Open..." }
    ],
    trailingSeparatorId: isAllCascading
      ? undefined
      : `heta_sep_open_url_${settings.openUrl}`
  })

  // 3. Open selected URL in new protected tab
  createMenuGroup({
    rootId: MENU_OPEN_SELECTION_ROOT,
    title: "Open selected URL in new protected tab",
    contexts: SELECTION_OR_LINK_CONTEXTS,
    mode: settings.openSelection,
    items: [
      { id: MENU_OPEN_SELECTION_FREEZE, title: "Freeze Mode" },
      { id: MENU_OPEN_SELECTION_ANTI_REDIRECT, title: "Anti-Redirect Mode" },
      { id: MENU_OPEN_SELECTION_CUSTOMIZE, title: "Customize & Open..." }
    ],
    trailingSeparatorId: isAllCascading
      ? undefined
      : `heta_sep_open_selection_${settings.openSelection}`
  })

  createSeparator(MENU_SEPARATOR_2)
}

const createDebugSection = (): void => {
  createSeparator(MENU_SEPARATOR_DEBUG)

  const anchorInfo = getLastClickedAnchorInfo()
  const targetUrl = anchorInfo?.linkUrl || anchorInfo?.pageUrl || ""
  const selectedUrl = anchorInfo?.selectedText || anchorInfo?.anchorText || ""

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

    // Root Menu Item
    chrome.contextMenus.create({
      id: PARENT_MENU_ID,
      title: "Heta - Tab Helper",
      contexts: ALL_CONTEXTS
    })

    // Section 1: Linked Instance Actions (if linked)
    if (linkedInstance) {
      createInstanceSection(linkedInstance, settings.instanceSection)
    }

    // Section 2: Tab Protection (Cascading / Flat / Hidden)
    createTabProtectionSection(settings)

    // Section 3: Open Heta Popup
    chrome.contextMenus.create({
      id: MENU_OPEN_POPUP,
      parentId: PARENT_MENU_ID,
      title: "Open Heta Helper",
      contexts: ALL_CONTEXTS
    })

    // Section 4: Detected URL Info (when enabled in Settings, non-clickable)
    if (showDebugInfo) {
      createDebugSection()
    }
  } catch (error) {
    console.error("Failed to update context menus", error)
  }
}
