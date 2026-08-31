import { handleContextMenuClick, updateContextMenus } from "./core"

// Setup context menus on extension install or update
chrome.runtime.onInstalled.addListener(() => {
  void updateContextMenus()
})

// Setup context menus on startup
chrome.runtime.onStartup.addListener(() => {
  void updateContextMenus()
})

// Listen to context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  void handleContextMenuClick(info, tab)
})
