export const enBlockSite = {
  title: "Block Site Manager",
  aboutTitle: "About Block Site feature",
  addBar: {
    placeholder:
      "Domain or URL to block (e.g. example.com or site.com/path)",
    bulkTitle: "Add multiple domains / URLs (Bulk Add)",
    blockDomain: "Block Domain",
    blockDomainDesc: "Block entire domain (*.site.com)",
    blockUrlPath: "Block URL Path",
    blockUrlPathDesc: "Block path only (strip queries)"
  },
  sort: {
    name: "Name",
    date: "Modified date",
    status: "Status"
  },
  item: {
    selectAria: "Select {{domain}}",
    saveEdit: "Save edit",
    cancelEdit: "Cancel edit",
    disableTitle: "Disable blocking for this domain",
    enableTitle: "Enable blocking for this domain",
    editTitle: "Edit domain",
    removeTitle: "Remove domain"
  },
  empty: {
    title: "No blocked domains yet",
    description: "Add a domain above to get started.",
    noMatchTitle: "No matching domains",
    noMatchDescription: "No domains match the current status filter."
  },
  bulkDialog: {
    title: "Add Multiple Domains / URLs",
    description: "Paste multiple domains or URL paths (one per line)",
    label: "Domain & URL Pattern List",
    hint: "Duplicate or invalid items will be automatically reported.",
    confirm: "Add Domains",
    confirmTitle: "Add Domains (Ctrl+Enter)"
  },
  infoDialog: {
    title: "Block Site Feature",
    description: "Prevent access to specific domains across your browser",
    useful1: "Blocking ads and tracking domains",
    useful2: "Preventing access to distracting websites",
    useful3: "Creating a focused browsing environment",
    useful4: "Blocking malicious or unwanted sites",
    step1: "Add domains to your block list using the input field above",
    step2: "Changes are automatically applied to browser blocking rules",
    step3: "The browser will actively prevent connections to these domains",
    step4: "Both incoming and outgoing requests are blocked",
    feature1:
      "Block main domains and all subdomains (e.g. example.com blocks www.example.com)",
    feature2: "Block all resource types (pages, scripts, images, etc.)",
    feature3: "Edit, toggle, or remove domains from your block list",
    feature4: "Bulk select and manage multiple domains at once"
  },
  confirm: {
    removeTitle: "Remove blocked domain?",
    removeDescription:
      "Are you sure you want to unblock and remove \"{{domain}}\"?",
    disableSelectedTitle: "Disable {{count}} selected domain(s)?",
    disableSelectedDescription:
      "This will pause blocking for {{count}} currently active selected domain(s).",
    enableSelectedTitle: "Enable {{count}} selected domain(s)?",
    enableSelectedDescription:
      "This will re-enable blocking for {{count}} paused selected domain(s).",
    deleteSelectedTitle: "Remove {{count}} selected domain(s)?",
    deleteSelectedDescription:
      "This will remove {{count}} selected domain(s) from the block list and restore normal access."
  },
  toasts: {
    invalidPattern: "Invalid domain or URL pattern.",
    invalidDomain: "Invalid domain.",
    invalidActiveTab: "Active tab is not a valid HTTP URL.",
    extractDomainFailed: "Failed to extract domain from active tab.",
    extractPathFailed: "Failed to extract URL path from active tab.",
    blockedDomain: "Blocked domain \"{{domain}}\".",
    blockedPath: "Blocked URL path \"{{path}}\".",
    noValidDomains: "No valid domains provided.",
    bulkAddedAll: {
      one: "Blocked {{count}} domain.",
      other: "Blocked {{count}} domains."
    },
    bulkAddedPartial: {
      one: "Blocked {{count}} domain · {{skipped}}.",
      other: "Blocked {{count}} domains · {{skipped}}."
    },
    bulkAddedNone: "No domains blocked: {{skipped}}."
  },
  validation: {
    empty: "Input cannot be empty.",
    invalidHost: "Invalid domain/host in URL pattern.",
    minSegments: "Domain must have at least two segments (e.g. example.com).",
    invalidFormat: "Domain format is invalid.",
    duplicate: "This domain or pattern is already blocked."
  }
} as const
