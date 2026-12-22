export const enCommon = {
  actions: {
    add: "Add",
    addMultiple: "Add Multiple",
    apply: "Apply",
    back: "Back",
    cancel: "Cancel",
    clear: "Clear",
    clearAll: "Clear All",
    close: "Close",
    confirm: "Confirm",
    continue: "Continue",
    copy: "Copy",
    copyAll: "Copy All",
    copied: "Copied!",
    copiedUrl: "Copied URL",
    create: "Create",
    delete: "Delete",
    deleteSelected: "Delete selected",
    deleteSelectedConfirm: "Delete Selected",
    disableSelected: "Disable selected",
    disableSelectedConfirm: "Disable Selected",
    download: "Download",
    edit: "Edit",
    enableSelected: "Enable selected",
    enableSelectedConfirm: "Enable Selected",
    export: "Export",
    import: "Import",
    load: "Load",
    moreOptions: "More options",
    open: "Open",
    refresh: "Refresh",
    remove: "Remove",
    reset: "Reset",
    resetFilter: "Reset Filter",
    save: "Save",
    saveChanges: "Save Changes",
    selectAll: "Select All",
    show: "Show",
    unpin: "Unpin"
  },
  states: {
    adding: "Adding...",
    creating: "Creating...",
    loading: "Loading...",
    opening: "Opening...",
    saving: "Saving...",
    modifiedAt: "Modified: {{date}}",
    none: "(none)"
  },
  bulk: {
    actions: "Bulk actions",
    actionsCount: "Bulk actions ({{count}})",
    selectAll: "Select all",
    clearSelection: "Clear selection",
    invertSelection: "Invert selection",
    duplicates: {
      one: "{{count}} duplicate",
      other: "{{count}} duplicates"
    },
    invalid: "{{count}} invalid",
    addedAll: "{{action}} {{count}} {{entity}}.",
    addedPartial: "{{action}} {{count}} · {{skipped}}.",
    addedNone: "No {{entity}} added: {{skipped}}."
  },
  sortFilter: {
    label: "Sort & Filter",
    sortBy: "Sort by",
    status: "Status",
    reset: "Reset",
    asc: "Asc",
    desc: "Desc",
    all: "All",
    active: "Active",
    disabled: "Disabled",
    paused: "Paused",
    oldest: "Oldest",
    newest: "Newest",
    aToZ: "A–Z",
    zToA: "Z–A"
  },
  modal: {
    close: "Close",
    closeWithKey: "Close (`)",
    closeWithKeys: "Close (` or Esc)"
  },
  dialog: {
    usefulFor: "This is useful for:",
    howToUse: "How to use:",
    features: "Features:",
    keyFeatures: "Key Features:"
  },
  counts: {
    selected: "{{count}} selected",
    active: "{{count}} active",
    total: "{{count}} total"
  },
  preview: {
    noItems: "No items available to display."
  }
} as const
