export const enUrlEditor = {
  title: "URL Editor",
  aboutTitle: "About URL Editor feature",
  capsule: {
    params: {
      one: "{{count}} query param",
      other: "{{count}} query params"
    }
  },
  header: {
    clean: "Clean",
    cleanCount: "Clean ({{count}})",
    cleanTooltip: "Clean URL — {{actions}}{{rules}}",
    unwrapAction: "Unwrap {{rule}}",
    cleanPathAction: "clean tracking path",
    removeParamsAction: {
      one: "remove {{count}} tracking param",
      other: "remove {{count}} tracking params"
    },
    reloadTitle: "Reload URL from active tab",
    reloadedTitle: "URL reloaded"
  },
  form: {
    currentUrl: "Current URL",
    currentUrlPlaceholder: "https://example.com/path?query=1#section",
    scheme: "Scheme",
    schemePlaceholder: "https",
    host: "Host",
    hostPlaceholder: "example.com",
    port: "Port",
    portPlaceholder: "443",
    path: "Path",
    pathPlaceholder: "/path/to/resource",
    fragment: "Fragment",
    fragmentPlaceholder: "section-name"
  },
  queryParams: {
    title: "Query Parameters",
    clearAll: "Clear all",
    clearAllTitle: "Clear all query parameters",
    addParameter: "Add parameter",
    keyPlaceholder: "Key",
    valuePlaceholder: "Value",
    keyAria: "Parameter {{index}} key",
    valueAria: "Parameter {{index}} value",
    removeAria: "Remove parameter {{name}}",
    removeTitle: "Remove parameter",
    empty: "No query parameters. Click \"Add parameter\" to append."
  },
  preview: {
    title: "Preview",
    unpin: "Unpin",
    pinToBottom: "Pin to bottom",
    unpinTitle: "Unpin preview from bottom",
    pinTitle: "Pin preview to bottom",
    empty: "No preview available"
  },
  footer: {
    copyPreview: "Copy Preview",
    applyToTab: "Apply to Tab",
    applyTitle: "Apply to Active Tab (Ctrl+Enter)"
  },
  infoDialog: {
    title: "URL Editor Feature",
    description:
      "Decompose, clean tracking parameters, edit components, and rebuild URL",
    useful1: "Scheme — Protocol (https, http)",
    useful2: "Host — Domain name or IP address (example.com)",
    useful3: "Port — Optional port number (e.g. 443, 8080)",
    useful4: "Path — Resource path (e.g. /app/dashboard)",
    useful5: "Query Parameters — Key/value pairs with dynamic row manipulation",
    useful6: "Fragment — Anchor part after #",
    step1:
      "Type or paste a full URL into Current URL or modify any component below",
    step2:
      "When tracking parameters or redirect wrappers are detected, click Clean in the header to strip them",
    step3: "Add/remove/edit individual Query Parameters (Key & Value)",
    step4:
      "Press Ctrl + Enter (or Cmd + Enter) to immediately apply to the active tab",
    step5: "Use Copy Preview to copy the constructed URL to clipboard",
    feature1: "Auto-detects and loads current active tab URL on open",
    feature2:
      "Instant parsing from Current URL into editable components with live Preview",
    feature3:
      "Conditional Clean URL button for global tracking params and popular sites (Google, YouTube, Amazon, Shopee, Facebook, X, TikTok, Reddit, and more)",
    feature4:
      "Automatic Freeze integration when applying URLs to protected tabs",
    feature5:
      "Sticky actions bar with instant clipboard copy and tab navigation"
  },
  confirm: {
    clearTitle: "Clear all parameters?",
    clearDescription: {
      one: "Remove all {{count}} query parameter? This cannot be undone.",
      other: "Remove all {{count}} query parameters? This cannot be undone."
    },
    clearConfirm: "Clear All"
  },
  toasts: {
    noActiveTabReload: "No active tab URL to reload.",
    cleaned: "Cleaned URL: {{details}}.",
    cleanedUnwrap: "unwrapped {{rule}}",
    cleanedPath: "cleaned path",
    cleanedParams: {
      one: "removed {{count}} tracking param",
      other: "removed {{count}} tracking params"
    },
    pinSaveFailed: "Failed to save preview pin preference.",
    copyFailed: "Failed to copy URL."
  },
  validation: {
    invalidCurrentUrl:
      "Enter a valid full URL including scheme (e.g. https://example.com).",
    decomposeFailed:
      "Active tab URL could not be decomposed into standard parts.",
    invalidScheme:
      "Scheme must start with a letter and use valid URL characters.",
    blockedScheme: "Scheme \"{{scheme}}:\" is blocked for security reasons.",
    hostRequired: "Host is required.",
    invalidHostChars:
      "Host must not contain spaces, slashes, or a scheme prefix.",
    portNotSupported: "Port is not supported for \"{{scheme}}:\" URLs.",
    invalidPortRange: "Port must be a number between 1 and 65535.",
    invalidSyntax: "Invalid host or URL syntax.",
    enterValidUrl: "Enter a valid URL to apply."
  },
  messages: {
    invalidUrl: "Please enter a valid URL.",
    noActiveTab: "No active tab available.",
    unlockBeforeNonHttp:
      "Unlock Freeze protection on this tab before navigating to a non-HTTP URL.",
    updateFreezeFailed: "Failed to update Freeze protection URL.",
    appliedAndUpdatedFreeze: "Applied and updated Freeze protection URL.",
    applyFailed: "Failed to apply URL to active tab.",
    applied: "Applied to active tab."
  }
} as const
