export const PARENT_MENU_ID = "heta_root"

// Section 1: Linked Instance
export const MENU_INSTANCE_ROOT = "heta_instance_root"
export const MENU_ADD_TAB = "heta_instance_add"
export const MENU_PUSH_TAB = "heta_instance_push"
export const MENU_POP_TAB = "heta_instance_pop"
export const MENU_SEPARATOR_1 = "heta_sep_1"

// Section 2: Tab Protection (Cascading sub-menus or flat sections)
// 1. Protect current tab
export const MENU_PROTECT_CURRENT_ROOT = "heta_protect_current_root"
export const MENU_PROTECT_CURRENT_FREEZE = "heta_protect_current_freeze"
export const MENU_PROTECT_CURRENT_ANTI_REDIRECT =
  "heta_protect_current_anti_redirect"
export const MENU_PROTECT_CURRENT_UNPROTECT = "heta_protect_current_unprotect"

// 2. Open URL in new protected tab (link / media)
export const MENU_OPEN_URL_ROOT = "heta_open_url_root"
export const MENU_OPEN_URL_FREEZE = "heta_open_url_freeze"
export const MENU_OPEN_URL_ANTI_REDIRECT = "heta_open_url_anti_redirect"
export const MENU_OPEN_URL_CUSTOMIZE = "heta_open_url_customize"

// 3. Open selected URL in new protected tab (selection or anchor text URL)
export const MENU_OPEN_SELECTION_ROOT = "heta_open_selection_root"
export const MENU_OPEN_SELECTION_FREEZE = "heta_open_selection_freeze"
export const MENU_OPEN_SELECTION_ANTI_REDIRECT =
  "heta_open_selection_anti_redirect"
export const MENU_OPEN_SELECTION_CUSTOMIZE = "heta_open_selection_customize"

export const MENU_SEPARATOR_2 = "heta_sep_2"

// Section 3: Open Popup
export const MENU_OPEN_POPUP = "heta_open_popup"

// Section 4: Debug Info (Detected URL and Selected URL, disabled / non-clickable)
export const MENU_SEPARATOR_DEBUG = "heta_sep_debug"
export const MENU_DEBUG_URL = "heta_debug_url"
export const MENU_DEBUG_SELECTED = "heta_debug_selected"

export type MenuContexts = NonNullable<
  chrome.contextMenus.CreateProperties["contexts"]
>

export const ALL_CONTEXTS: MenuContexts = [
  "page",
  "link",
  "selection",
  "image",
  "video",
  "audio",
  "frame"
]

export const URL_CONTEXTS: MenuContexts = [
  "link",
  "image",
  "video",
  "audio"
]

export const SELECTION_OR_LINK_CONTEXTS: MenuContexts = [
  "selection",
  "link"
]
