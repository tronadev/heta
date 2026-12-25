export const enBatchUrl = {
  title: "Batch Links",
  linkCount: {
    one: "({{count}} link)",
    other: "({{count}} links)"
  },
  linkCountBare: {
    one: "{{count}} link",
    other: "{{count}} links"
  },
  toolbar: {
    addActiveTab: "Add active tab URL to list",
    addActiveTabLocked: "Cannot add URLs while batch opening is in progress",
    addedActiveTab: "Added active tab URL",
    importPattern: "Import from Pattern",
    clearLinks: "Clear links"
  },
  textarea: {
    placeholder: "Paste URLs here (one per line) or import from pattern...",
    lockedTitle: "Batch opening in progress. Reset progress to edit URLs.",
    lockedBadge: "Locked (in progress)"
  },
  controls: {
    sizeLabel: "Size:",
    openAll: "ALL",
    openEach: "EACH",
    resetProgress: "Reset batch progress",
    settingsTitle: "Batch Settings",
    settingsButtonTitle: "Batch opening settings",
    openModeLabel: "Open Mode:",
    modes: {
      normal: "Normal",
      antiRedirect: "Anti-Redirect",
      freeze: "Freeze"
    },
    modeDescriptions: {
      normal: "Standard tab opening without protection.",
      antiRedirect:
        "Blocks background auto-redirects while permitting user clicks.",
      freeze: "Strictly freezes each opened tab at its destination URL."
    },
    moreActionsTitle: "More actions for current URLs",
    addToInstance: "Add to instance",
    createInstance: "Create new instance",
    blockDomains: "Block domains",
    blockUrlPaths: "Block URL paths",
    openedProgress:
      "Opened batch {{batch}} of {{totalBatches}} ({{opened}}/{{total}})",
    readyProgress: "Ready ({{count}} total URLs)"
  },
  patternDialog: {
    title: "Import from Pattern",
    step1Desc: "Configure URL pattern and ID range",
    step2Desc: "Preview and confirm import",
    urlPatternLabel: "URL Pattern",
    urlPatternPlaceholder: "https://example.com/item/{id}",
    prependWwwTitle: "Prepend https://www.",
    insertIdTitle: "Insert {id} placeholder",
    idRangeLabel: "ID Range",
    startIdPlaceholder: "Start ID",
    endIdPlaceholder: "End ID",
    shiftRangeTitle: "Shift range forward",
    previewLabel: "Preview Generated URLs",
    previewMore: "... (+{{count}} more URLs) ...",
    continueTitle: "Continue (Ctrl+Enter)",
    importTitle: "Import (Ctrl+Enter)",
    importButton: "Import {{count}} URLs",
    noUrlsGenerated: "No URLs were generated.",
    generateFailed: "Failed to generate URLs."
  },
  confirm: {
    clearTitle: "Clear all URLs?",
    clearDescription: "This will remove all {{count}} URLs from the batch list.",
    clearConfirm: "Clear URLs",
    blockDomainsTitle: "Block extracted domains?",
    blockDomainsDescription:
      "Found {{count}} unique domain(s) from current URLs. Do you want to add them to your blocked sites list?",
    blockDomainsConfirm: "Block Domains",
    blockPathsTitle: "Block extracted URL paths?",
    blockPathsDescription:
      "Found {{count}} unique URL path(s) from current URLs. Do you want to add them to your blocked list?",
    blockPathsConfirm: "Block URL Paths"
  },
  toasts: {
    allOpenedReset: "All URLs already opened. Resetting progress.",
    invalidActiveTab: "Active tab is not a valid HTTP URL.",
    urlAlreadyInList: "This URL is already in the list.",
    getActiveTabFailed: "Failed to get active tab.",
    noValidDomains: "No valid domains could be extracted from URLs.",
    noValidPaths: "No valid URL paths could be extracted from URLs.",
    domainsAlreadyBlocked: "All extracted domain(s) are already in the block list.",
    pathsAlreadyBlocked: "All extracted URL path(s) are already in the block list.",
    addedDomains: "Added {{count}} new domain(s) to block list.",
    addedPaths: "Added {{count}} new URL path(s) to block list.",
    addedToInstance: "Added URLs to instance \"{{name}}\".",
    addToInstanceFailed: "Failed to add URLs to instance.",
    createdInstance: "Created new instance \"{{name}}\" with {{count}} URL(s).",
    createInstanceFailed: "Failed to create instance."
  },
  validation: {
    patternRequired: "URL pattern is required.",
    missingPlaceholder: "Pattern must contain {id} placeholder.",
    invalidNumbers: "Start ID and End ID must be valid numbers.",
    startGreaterThanEnd: "Start ID must be less than or equal to End ID.",
    rangeTooLarge: "Range too large (max 10,000 URLs)."
  }
} as const
