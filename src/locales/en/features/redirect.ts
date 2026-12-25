export const enRedirect = {
  title: "Redirect Manager",
  aboutTitle: "About Redirect feature",
  addBar: {
    fromPlaceholder: "From pattern (e.g. *.ads.com)",
    toPlaceholder: "To URL (e.g. google.com)",
    preservePathAria: "Preserve path and query",
    preservePathOn: "Preserve path, query & hash: ON",
    preservePathOff: "Preserve path, query & hash: OFF",
    bulkTitle: "Add multiple redirect rules (Bulk Add)"
  },
  sort: {
    source: "Source URL",
    target: "Target URL",
    date: "Modified date",
    status: "Status"
  },
  item: {
    fromPlaceholder: "From pattern",
    toPlaceholder: "To URL",
    selectAria: "Select {{url}}",
    keepPathBadge: "keep path",
    preservePathOnAria: "Disable preserve path for {{url}}",
    preservePathOffAria: "Enable preserve path for {{url}}",
    preservePathOnTitle: "Preserve path, query & hash: ON (click to turn off)",
    preservePathOffTitle: "Preserve path, query & hash: OFF (click to turn on)",
    saveEdit: "Save edit",
    cancelEdit: "Cancel edit",
    disableTitle: "Disable this redirect rule",
    enableTitle: "Enable this redirect rule",
    editTitle: "Edit rule",
    removeTitle: "Remove rule"
  },
  empty: {
    title: "No redirect rules yet",
    description: "Add a redirect pattern above to get started.",
    noMatchTitle: "No matching redirect rules",
    noMatchDescription: "No redirect rules match the current status filter."
  },
  bulkDialog: {
    title: "Add Multiple Redirect Rules",
    description:
      "Enter each redirect rule on a new line (fromUrl and toUrl separated by space)",
    label: "Rules List (fromUrl toUrl)",
    hint: "Tip: Target URLs without http:// or https:// will automatically be prefixed with https://.",
    keepPath: "Keep path & query",
    confirm: "Add Rules",
    confirmTitle: "Add Rules (Ctrl+Enter)"
  },
  infoDialog: {
    title: "Redirect Manager Feature",
    description:
      "Automatically redirect requests from one URL pattern to another",
    useful1: "Redirecting old domains to new destinations",
    useful2: "Blocking ads or trackers by redirecting to blank pages",
    useful3: "Creating custom shortcuts to frequently visited pages",
    useful4: "Redirecting tracking URLs to privacy-friendly alternatives",
    step1: "Enter the source URL pattern (supports wildcards with *)",
    step2:
      "Enter the target URL (if protocol is omitted, https:// will be added)",
    step3: "Click + Add or press Enter",
    step4: "Changes are automatically synchronized to browser network rules",
    feature1:
      "Support for wildcard patterns (*.example.com or example.com)",
    feature2: "Bulk add multiple redirect rules at once",
    feature3: "Inline edit or toggle enable/disable per redirect rule",
    feature4: "Immediate automatic synchronization with Declarative Net Request"
  },
  confirm: {
    removeTitle: "Remove redirect rule?",
    removeDescription:
      "Are you sure you want to remove rule from \"{{fromUrl}}\" to \"{{toUrl}}\"?",
    disableSelectedTitle: "Disable {{count}} selected redirect rule(s)?",
    disableSelectedDescription:
      "This will pause redirection for {{count}} currently active selected rule(s).",
    enableSelectedTitle: "Enable {{count}} selected redirect rule(s)?",
    enableSelectedDescription:
      "This will re-enable redirection for {{count}} paused selected rule(s).",
    deleteSelectedTitle: "Remove {{count}} selected redirect rule(s)?",
    deleteSelectedDescription:
      "This will remove {{count}} selected redirect rule(s) from your settings."
  },
  toasts: {
    emptySource: "Source URL cannot be empty.",
    emptyTarget: "Target URL cannot be empty.",
    invalidRule: "Invalid rule.",
    noValidRules: "No valid redirect rules provided.",
    bulkAddedAll: {
      one: "Added {{count}} redirect rule.",
      other: "Added {{count}} redirect rules."
    },
    bulkAddedPartial: {
      one: "Added {{count}} rule · {{skipped}}.",
      other: "Added {{count}} rules · {{skipped}}."
    },
    bulkAddedNone: "No redirect rules added: {{skipped}}."
  },
  validation: {
    emptySource: "Source URL cannot be empty.",
    emptyTarget: "Target URL cannot be empty.",
    minSegments: "Source URL pattern must contain at least two segments.",
    invalidSourceFormat: "Source URL pattern format is invalid.",
    invalidTargetUrl: "Target URL is invalid.",
    duplicate: "Redirect rule already exists."
  }
} as const
