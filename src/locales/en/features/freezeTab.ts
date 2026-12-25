export const enFreezeTab = {
  title: "Active Tab Protection",
  toolbar: {
    infoAria: "Mode explanation and help",
    infoTitle: "Mode Explanation & Help",
    openAria: "Open in protected tab",
    openTitle: "Open in Protected Tab",
    refreshAria: "Refresh tab state",
    refreshTitle: "Refresh Tab State"
  },
  hostAccess: {
    warning: "Website access is required for Freeze & Anti-Redirect rules.",
    grantButton: "Grant Access",
    granted: "Website access granted.",
    required: "Website access is required to apply tab protection."
  },
  noHttpTab:
    "Please focus an active web page (http/https) to enable tab freeze protection.",
  modes: {
    freeze: {
      label: "Freeze Mode",
      shortLabel: "Freeze",
      description: "Strict lock: Blocks link navigations, forms & redirects",
      activeStatusLabel: "Active: Full Navigation Freeze",
      openButtonLabel: "Open with Freeze",
      openDescription:
        "Locks tab immediately. Blocks navigations & redirects."
    },
    "anti-redirect": {
      label: "Anti-Redirect",
      shortLabel: "Anti-Redirect",
      description: "Smart lock: Blocks auto-redirects, allows clicks",
      activeStatusLabel: "Active: Anti-Redirect Guard",
      openButtonLabel: "Open with Anti-Redirect",
      openDescription:
        "Blocks auto-redirects, allows interactive link clicks."
    }
  },
  unlockTab: "Unlock Tab",
  unlockAll: "Unlock All",
  list: {
    title: "Protected Tabs",
    loading: "Loading protected tabs...",
    emptyTitle: "No tabs currently locked",
    emptyDescription:
      "Focus any browser tab and select Freeze or Anti-Redirect to protect it from unwanted navigation.",
    editAria: "Edit URL for {{target}}",
    editTitle: "Edit locked URL",
    switchAria: "Switch to {{target}}",
    switchTitle: "Switch to this tab",
    unlockAria: "Unlock {{target}}",
    unlockTitle: "Unlock tab"
  },
  openDialog: {
    title: "Open in Protected Tab",
    description: "Launch a new URL with instant protection mode",
    targetUrlLabel: "Target URL:",
    urlPlaceholder: "e.g. https://example.com",
    urlHint:
      "Enter any domain or full URL. Protocol (https://) will be added automatically if omitted.",
    selectModeLabel: "Select Protection Mode to Launch:",
    invalidUrl: "Please enter a valid http/https URL.",
    openFailed: "Could not open protected tab.",
    launchFailed: "Failed to launch protected tab."
  },
  editDialog: {
    title: "Edit Protected URL",
    descriptionWithTitle: "Update locked URL for \"{{title}}\"",
    descriptionFallback: "Update locked URL for this protected tab",
    lockedUrlLabel: "Locked URL:",
    urlPlaceholder: "e.g. https://example.com",
    urlHint: "Protocol (https://) will be added automatically if omitted.",
    navigateCheckbox: "Navigate tab to new URL",
    saveUrl: "Save URL",
    invalidUrl: "Please enter a valid http/https URL.",
    updateFailed: "Failed to update locked URL."
  },
  infoDialog: {
    title: "Freeze Tab & Protection Modes",
    description:
      "Lock tabs to prevent unwanted redirects or preserve exact page states",
    freezeTitle: "Freeze Mode [Badge: F]",
    freezeIntro:
      "Strictly locks the tab at the current URL using browser Declarative Net Request rules.",
    freezePoint1:
      "Blocks top-level navigations, including same-domain redirects and HTTP 302s.",
    freezePoint2:
      "Blocks navigation links (a[href], area[href]), form submissions, and meta refresh tags.",
    freezePoint3:
      "In-page controls like video play buttons, dropdowns, and checkboxes remain usable.",
    antiTitle: "Anti-Redirect Mode [Badge: A]",
    antiIntro:
      "Smart protection mode that distinguishes user navigation from automatic redirects.",
    antiPoint1:
      "Blocks automatic redirects (JS location assignments, synthetic clicks, meta refresh, background timer scripts).",
    antiPoint2:
      "Allows trusted link clicks, form submissions, address bar input, bookmarks, and back/forward navigation.",
    antiPoint3:
      "Automatically updates the locked destination URL when you actively navigate.",
    badgeTitle: "Toolbar Badge Indicator:",
    badgeDescription:
      "The extension icon on your browser toolbar will display an orange F badge for Freeze Mode or a violet A badge for Anti-Redirect Mode whenever you switch to a protected tab."
  },
  confirm: {
    unlockTitle: "Unlock protected tab?",
    unlockDescription: "Disable protection for \"{{title}}\"?",
    thisTabFallback: "this tab",
    unlockAllTitle: "Unlock all protected tabs?",
    unlockAllDescription:
      "Disable protection for all {{count}} protected tab(s)?"
  },
  toasts: {
    updateFailed: "Failed to update freeze state.",
    unlockFailed: "Failed to unlock tab.",
    unlockAllFailed: "Failed to unlock tabs.",
    switchFailed: "Could not switch to tab."
  },
  messages: {
    applyRuleFailed:
      "Could not apply browser protection rule. Check site access permissions.",
    saveStateFailed: "Failed to save tab protection state.",
    openTabFailed: "Could not open a new browser tab.",
    applyRuleNewTabFailed:
      "Could not apply protection rule. Check site permissions.",
    tabOpenedRuleFailed:
      "Tab opened, but protection rule could not be applied. Check site permissions.",
    persistNewTabFailed: "Failed to persist protection state for new tab.",
    navigateFailed: "Failed to navigate protected tab.",
    entryNotFound: "Protected tab entry was not found.",
    updateRuleFailed:
      "Could not update browser protection rule. Check site access permissions.",
    saveUpdatedUrlFailed: "Failed to save updated protection URL.",
    unlockedTabs: "Unlocked {{count}} tab(s).",
    noProtectedTabs: "No protected tabs to unlock.",
    unlockAllFailed: "Failed to unlock all protected tabs.",
    updateProtectionFailed: "Failed to update tab protection.",
    cannotFreezeNonWeb: "Cannot freeze non-web pages."
  }
} as const
