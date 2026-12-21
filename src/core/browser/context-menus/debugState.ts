import { getContextMenuUrlInfoEnabled } from "../../storage/stateStore"
import { formatDebugMenuTitle, isUrlText, normalizeUrl } from "../../utils/url"
import { MENU_DEBUG_SELECTED, MENU_DEBUG_URL } from "./constants"

export interface ClickedAnchorInfo {
  anchorText?: string
  linkUrl?: string
  selectedText?: string
  pageUrl?: string
  tabId?: number
  timestamp: number
}

const ANCHOR_INFO_TTL_MS = 15000

// State to store clicked anchor details received from content script
let lastClickedAnchorInfo: ClickedAnchorInfo | null = null

export const setLastClickedAnchorInfo = (
  info: Omit<ClickedAnchorInfo, "timestamp">
): void => {
  lastClickedAnchorInfo = {
    ...info,
    timestamp: Date.now()
  }
}

export const getLastClickedAnchorInfo = (): ClickedAnchorInfo | null => {
  if (!lastClickedAnchorInfo) return null
  // Expire after 15 seconds
  if (Date.now() - lastClickedAnchorInfo.timestamp > ANCHOR_INFO_TTL_MS) {
    lastClickedAnchorInfo = null
    return null
  }
  return lastClickedAnchorInfo
}

/**
 * Dynamically update debug menu item titles on right-click if debug info is enabled
 */
export const updateContextMenuDebugInfo = async (
  info: Omit<ClickedAnchorInfo, "timestamp">
): Promise<void> => {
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
export const getSelectedOrAnchorUrl = (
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
  if (anchorInfo?.anchorText && isUrlText(anchorInfo.anchorText)) {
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
