import { getBackgroundTranslator } from "../../i18n/backgroundRuntime"
import type { Translator } from "../../i18n/types"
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
  URL_CONTEXTS,
  type MenuContexts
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
  contexts: MenuContexts
  mode: "cascading" | "flat" | "hidden"
  items: MenuItemSpec[]
  trailingSeparatorId?: string
}

const createSeparator = (
  id: string,
  contexts: MenuContexts = ALL_CONTEXTS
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
  mode: "cascading" | "flat",
  translator: Translator
): void => {
  const { t, tPlural } = translator
  const countLabel = tPlural("contextMenu.tabCount", linkedInstance.tabs.length)

  if (mode === "cascading") {
    chrome.contextMenus.create({
      id: MENU_INSTANCE_ROOT,
      parentId: PARENT_MENU_ID,
      title: t("contextMenu.instanceRoot", { name: linkedInstance.name }),
      contexts: ALL_CONTEXTS
    })

    chrome.contextMenus.create({
      id: MENU_ADD_TAB,
      parentId: MENU_INSTANCE_ROOT,
      title: t("contextMenu.addTabCascading"),
      contexts: ALL_CONTEXTS
    })

    chrome.contextMenus.create({
      id: MENU_PUSH_TAB,
      parentId: MENU_INSTANCE_ROOT,
      title: t("contextMenu.pushTabCascading"),
      contexts: ALL_CONTEXTS
    })

    chrome.contextMenus.create({
      id: MENU_POP_TAB,
      parentId: MENU_INSTANCE_ROOT,
      title: t("contextMenu.popTabCascading", { countLabel }),
      contexts: ALL_CONTEXTS
    })
  } else {
    chrome.contextMenus.create({
      id: MENU_ADD_TAB,
      parentId: PARENT_MENU_ID,
      title: t("contextMenu.addTabFlat", { name: linkedInstance.name }),
      contexts: ALL_CONTEXTS
    })

    chrome.contextMenus.create({
      id: MENU_PUSH_TAB,
      parentId: PARENT_MENU_ID,
      title: t("contextMenu.pushTabFlat", { name: linkedInstance.name }),
      contexts: ALL_CONTEXTS
    })

    chrome.contextMenus.create({
      id: MENU_POP_TAB,
      parentId: PARENT_MENU_ID,
      title: t("contextMenu.popTabFlat", {
        name: linkedInstance.name,
        countLabel
      }),
      contexts: ALL_CONTEXTS
    })
  }

  createSeparator(MENU_SEPARATOR_1)
}

const createTabProtectionSection = (
  settings: ContextMenuSettings,
  translator: Translator
): void => {
  const { t } = translator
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
    title: t("contextMenu.protectCurrent"),
    contexts: ALL_CONTEXTS,
    mode: protectMode,
    items: [
      { id: MENU_PROTECT_CURRENT_FREEZE, title: t("contextMenu.freezeMode") },
      {
        id: MENU_PROTECT_CURRENT_ANTI_REDIRECT,
        title: t("contextMenu.antiRedirectMode")
      },
      {
        id: MENU_PROTECT_CURRENT_UNPROTECT,
        title: t("contextMenu.unprotectFull"),
        flatTitle: t("contextMenu.unprotectFlat")
      }
    ],
    trailingSeparatorId: isAllCascading
      ? undefined
      : `heta_sep_protect_${protectMode}`
  })

  // 2. Open URL in new protected tab
  createMenuGroup({
    rootId: MENU_OPEN_URL_ROOT,
    title: t("contextMenu.openUrl"),
    contexts: URL_CONTEXTS,
    mode: settings.openUrl,
    items: [
      { id: MENU_OPEN_URL_FREEZE, title: t("contextMenu.freezeMode") },
      {
        id: MENU_OPEN_URL_ANTI_REDIRECT,
        title: t("contextMenu.antiRedirectMode")
      },
      { id: MENU_OPEN_URL_CUSTOMIZE, title: t("contextMenu.customizeOpen") }
    ],
    trailingSeparatorId: isAllCascading
      ? undefined
      : `heta_sep_open_url_${settings.openUrl}`
  })

  // 3. Open selected URL in new protected tab
  createMenuGroup({
    rootId: MENU_OPEN_SELECTION_ROOT,
    title: t("contextMenu.openSelection"),
    contexts: SELECTION_OR_LINK_CONTEXTS,
    mode: settings.openSelection,
    items: [
      { id: MENU_OPEN_SELECTION_FREEZE, title: t("contextMenu.freezeMode") },
      {
        id: MENU_OPEN_SELECTION_ANTI_REDIRECT,
        title: t("contextMenu.antiRedirectMode")
      },
      {
        id: MENU_OPEN_SELECTION_CUSTOMIZE,
        title: t("contextMenu.customizeOpen")
      }
    ],
    trailingSeparatorId: isAllCascading
      ? undefined
      : `heta_sep_open_selection_${settings.openSelection}`
  })

  createSeparator(MENU_SEPARATOR_2)
}

const createDebugSection = (translator: Translator): void => {
  const { t } = translator
  createSeparator(MENU_SEPARATOR_DEBUG)

  const anchorInfo = getLastClickedAnchorInfo()
  const targetUrl = anchorInfo?.linkUrl || anchorInfo?.pageUrl || ""
  const selectedUrl = anchorInfo?.selectedText || anchorInfo?.anchorText || ""
  const noneLabel = t("contextMenu.debugNone")

  chrome.contextMenus.create({
    id: MENU_DEBUG_URL,
    parentId: PARENT_MENU_ID,
    title: formatDebugMenuTitle(
      t("contextMenu.debugUrl"),
      targetUrl,
      undefined,
      noneLabel
    ),
    enabled: false,
    contexts: ALL_CONTEXTS
  })

  chrome.contextMenus.create({
    id: MENU_DEBUG_SELECTED,
    parentId: PARENT_MENU_ID,
    title: formatDebugMenuTitle(
      t("contextMenu.debugSelected"),
      selectedUrl,
      undefined,
      noneLabel
    ),
    enabled: false,
    contexts: ALL_CONTEXTS
  })
}

let inFlightUpdate: Promise<void> | null = null
let pendingUpdate = false

const rebuildContextMenus = async (): Promise<void> => {
  try {
    await chrome.contextMenus.removeAll()

    const [translator, settings, linkedInstanceId, instances, showDebugInfo] =
      await Promise.all([
        getBackgroundTranslator(),
        getContextMenuSettings(),
        getLinkedContextMenuInstanceId(),
        getInstances(),
        getContextMenuUrlInfoEnabled()
      ])

    const linkedInstance = linkedInstanceId
      ? instances.find((inst: InstanceRecord) => inst.id === linkedInstanceId)
      : null

    // Root Menu Item
    chrome.contextMenus.create({
      id: PARENT_MENU_ID,
      title: translator.t("contextMenu.root"),
      contexts: ALL_CONTEXTS
    })

    // Section 1: Linked Instance Actions (if linked)
    if (linkedInstance) {
      createInstanceSection(linkedInstance, settings.instanceSection, translator)
    }

    // Section 2: Tab Protection (Cascading / Flat / Hidden)
    createTabProtectionSection(settings, translator)

    // Section 3: Open Heta Popup
    chrome.contextMenus.create({
      id: MENU_OPEN_POPUP,
      parentId: PARENT_MENU_ID,
      title: translator.t("contextMenu.openHelper"),
      contexts: ALL_CONTEXTS
    })

    // Section 4: Detected URL Info (when enabled in Settings, non-clickable)
    if (showDebugInfo) {
      createDebugSection(translator)
    }
  } catch (error) {
    console.error("Failed to update context menus", error)
  }
}

/**
 * Rebuild and sync browser context menus based on linked instance, tab protection, settings, and locale.
 * Uses a coalescing single-flight queue so overlapping calls never interleave removeAll() and create().
 */
export const updateContextMenus = async (): Promise<void> => {
  if (typeof chrome === "undefined" || !chrome.contextMenus) {
    return
  }

  if (inFlightUpdate) {
    pendingUpdate = true
    await inFlightUpdate
    return
  }

  const run = async (): Promise<void> => {
    try {
      do {
        pendingUpdate = false
        await rebuildContextMenus()
      } while (pendingUpdate)
    } finally {
      inFlightUpdate = null
    }
  }

  inFlightUpdate = run()
  await inFlightUpdate
}
