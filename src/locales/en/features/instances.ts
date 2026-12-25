export const enInstances = {
  title: "Instance Manager",
  aboutTitle: "About Instance feature",
  capsule: {
    instances: {
      one: "{{count}} instance",
      other: "{{count}} instances"
    },
    tabs: {
      one: "{{count}} tab",
      other: "{{count}} tabs"
    },
    groups: {
      one: "{{count}} group",
      other: "{{count}} groups"
    },
    clickToView: "Click to view",
    empty: "No tabs saved in this instance.",
    untitledGroup: "Untitled group",
    more: "... and {{count}} more"
  },
  card: {
    linkedTitle: "Linked to browser right-click context menu",
    recentlySavedTitle: "Most recently saved",
    recentlyOpenedTitle: "Most recently opened",
    addTabTitle: "Add active tab (keep tab open)",
    pushTabTitle: "Push active tab (add & close browser tab)",
    popTabTitle: "Pop tab (open top tab & remove from instance)",
    saveTabsTitle:
      "Save all current window tabs and groups to this instance",
    openTabsTitle: "Open tabs from this instance",
    openInBatch: "Open in Batch",
    linkMenu: "Link Context Menu",
    unlinkMenu: "Unlink Menu",
    empty: "Empty"
  },
  empty: {
    title: "No saved instances yet",
    descriptionPrefix: "Click ",
    descriptionHighlight: "+ Create",
    descriptionSuffix: " to snapshot your current workspace."
  },
  formDialog: {
    createTitle: "Create New Instance",
    editTitle: "Edit Instance",
    createDescription: "Save workspace tabs as a reusable snapshot",
    editDescription: "Update instance name, color theme and icon",
    nameLabel: "Instance Name",
    namePlaceholder: "e.g. Research, Work Project, Daily Reading",
    colorLabel: "Color Tag",
    iconLabel: "Icon",
    withCurrentTabs: "Create with current open tabs & groups",
    createButton: "Create Instance",
    invalidName: "Invalid instance name.",
    createFailed: "Failed to create instance.",
    updateFailed: "Failed to update instance."
  },
  openDialog: {
    title: "Open \"{{name}}\"",
    titleFallback: "Open Instance",
    description: "Choose how to restore {{summary}}",
    descriptionFallback: "Choose open mode",
    tabGroupsUnsupported:
      "Tab Groups API is not supported in this browser version.",
    flattenGroups: {
      one: "Flattens {{count}} saved group into one.",
      other: "Flattens {{count}} saved groups into one."
    },
    confirm: "Open Tabs",
    modes: {
      append: {
        label: "Append In",
        description: "Add saved tabs to current window (keeps groups)."
      },
      replace: {
        label: "Replace All",
        description: "Replace unpinned tabs in current window (keeps pinned)."
      },
      group: {
        label: "New Tab Group",
        description: "Open all tabs inside one new group named after instance."
      },
      newWindow: {
        label: "New Window",
        description: "Launch tabs in a new window (keeps saved groups)."
      }
    }
  },
  selectDialog: {
    title: "Add to Existing Instance",
    description: "Select an instance to append {{count}} URL(s)",
    noInstances: "No instances found. Please create a new instance first.",
    tabCount: "{{count}} tab(s)"
  },
  preview: {
    title: "Instance: {{name}}",
    titleFallback: "Tabs",
    description: "Saved tabs inside \"{{name}}\"",
    instanceFallback: "Instance",
    countLabel: "tabs"
  },
  infoDialog: {
    title: "Instance Manager Feature",
    description: "Create, save, and restore multiple tab workspaces",
    useful1: "Organizing different projects, topics, or workflows",
    useful2: "Switching between different sets of tabs quickly",
    useful3: "Saving and restoring specific tab configurations",
    useful4: "Managing multiple browser sessions efficiently",
    step1: "Click + Create to create a new tab instance",
    step2:
      "Use Save to snapshot current open tabs and Tab Groups to an instance",
    step3:
      "Use Open to restore via Append In, Replace All, New Tab Group (flattens groups into one), or New Window",
    step4: "Delete or manage instances at any time",
    feature1: "Preserves Tab Group titles, colors, and collapsed states",
    feature2: "Color-coded tags and custom icons for easy identification",
    feature3: "Tab and group count preview for each instance",
    feature4: "Badges for most recently saved and opened instances",
    feature5: "Remembers your last selected open mode automatically"
  },
  confirm: {
    overwriteTitle: "Overwrite \"{{name}}\"?",
    overwriteDescription:
      "This will replace all {{count}} saved tab(s) in \"{{name}}\" with the current window's tabs and Tab Groups.",
    overwriteConfirm: "Save & Overwrite",
    deleteTitle: "Delete instance \"{{name}}\"?",
    deleteDescription:
      "This will permanently delete this instance and all {{count}} saved tab(s) inside it.",
    deleteWarning:
      "All {{count}} saved tabs in this workspace instance will be permanently removed.",
    deleteConfirm: "Delete Instance",
    openInBatchTitle: "Open in Batch Links?",
    openInBatchDescription:
      "Load all {{count}} URL(s) from \"{{name}}\" into Batch Links and switch to the Batch tab?",
    openInBatchConfirm: "Open in Batch",
    emptyTitle: "Empty tabs in \"{{name}}\"?",
    emptyDescription:
      "This will clear all {{count}} saved tab(s) from this instance. The instance itself will not be deleted.",
    emptyConfirm: "Empty Instance"
  },
  toasts: {
    noSavedTabs: "Instance \"{{name}}\" has no saved tabs.",
    noTabsForBatch: "\"{{name}}\" has no tabs to open in Batch.",
    alreadyEmpty: "\"{{name}}\" is already empty.",
    updateFailed: "Failed to update instance."
  },
  validation: {
    nameRequired: "Instance name is required.",
    nameMinLength: "Instance name must be at least 2 characters."
  },
  messages: {
    created: "Created instance \"{{name}}\".",
    createFailed: "Failed to create instance.",
    noTabsToSave: "No tabs available to save.",
    notFound: "Instance not found.",
    saveFailed: "Failed to save instance.",
    savedTabs: "Saved {{count}} tab(s).",
    savedTabsWithGroups: "Saved {{count}} tab(s) ({{groupCount}} group(s)).",
    noTabs: "This instance has no tabs.",
    openFailed: "Failed to open tabs.",
    openedAppend: "Appended {{count}} tab(s).",
    openedReplace: "Replaced workspace with {{count}} tab(s).",
    openedGroup: "Opened {{count}} tab(s) in a new tab group.",
    openedNewWindow: "Opened {{count}} tab(s) in a new window.",
    noValidActiveTab: "No valid web tab active.",
    updateFailed: "Failed to update instance.",
    pushedTab: "Pushed tab into \"{{name}}\".",
    addedTab: "Added tab to \"{{name}}\".",
    noValidUrls: "No valid URLs to add.",
    addedUrls: "Added {{count}} URL(s) to \"{{name}}\".",
    noTabsToPop: "Instance has no tabs to pop.",
    poppedTab: "Popped tab \"{{title}}\".",
    emptyFailed: "Failed to empty instance.",
    emptiedTabs: "Emptied all tabs in \"{{name}}\".",
    deleteFailed: "Failed to delete instance.",
    deleted: "Deleted instance \"{{name}}\".",
    unlinkedMenu: "Unlinked \"{{name}}\" from context menu.",
    unlinkedMenuGeneric: "Unlinked instance from context menu.",
    linkedMenu: "Linked \"{{name}}\" to browser context menu!",
    linkedMenuGeneric: "Linked instance to browser context menu!"
  }
} as const
