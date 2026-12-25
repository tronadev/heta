export const enProfiles = {
  title: "Profile Manager",
  aboutTitle: "About Profile Manager feature",
  header: {
    exportAllAria: "Export all profiles to JSON",
    exportEmptyTitle: "No profiles to export",
    importTitle: "Import profiles from JSON"
  },
  capsule: {
    profiles: {
      one: "{{count}} profile",
      other: "{{count}} profiles"
    }
  },
  card: {
    scopeCount: {
      one: "{{count}} scope",
      other: "{{count}} scopes"
    },
    includedScopesTitle: "Included Scopes:\n{{items}}",
    noScopesTitle: "No scopes included",
    saveAria: "Save current state to {{name}}",
    saveTitle: "Save current workspace to this profile",
    reapplyAria: "Re-apply active profile {{name}}",
    loadAria: "Load profile {{name}}",
    reapplyTitle: "Active profile (click to re-apply)",
    loadTitle: "Load / Activate this profile",
    moreOptionsAria: "More options for {{name}}"
  },
  scopes: {
    batchUrl: {
      label: "Batch Links",
      description: "Batch Links",
      summaryUrls: "Batch Links ({{count}} URLs)",
      summaryPattern: "Batch Links (pattern)"
    },
    extractor: {
      label: "URL Extractor",
      description: "URL Extractor"
    },
    blockSite: {
      label: "Block Site",
      description: "Block Site"
    },
    redirect: {
      label: "Redirect Rules",
      description: "Redirect Rules"
    },
    instances: {
      label: "Instances",
      description: "Instances (Saved workspaces & tabs)"
    },
    summaryCount: "{{label}} ({{count}})",
    summaryEmpty: "{{label}} (empty — clears current)"
  },
  empty: {
    title: "No profiles available",
    descriptionPrefix: "Click ",
    createHighlight: "+ Create",
    orText: " or ",
    importHighlight: "Import",
    descriptionSuffix: " to get started."
  },
  formDialog: {
    createTitle: "Create New Profile",
    editTitle: "Edit Profile",
    createDescription:
      "Save your extension configurations with selective scopes",
    editDescription: "Update profile details and inclusion scopes",
    nameLabel: "Profile Name",
    namePlaceholder: "e.g. Work Workspace, Dev Setup, Shopping",
    descriptionLabel: "Description",
    optionalLabel: "(optional)",
    descriptionPlaceholder: "Notes or details about this profile...",
    includedScopesLabel: "Included Scopes",
    editScopesHint:
      "Unchecked scopes will be removed; newly checked scopes capture your current workspace; unchanged scopes keep their saved snapshot.",
    createButton: "Create Profile",
    invalidName: "Invalid profile name.",
    selectAtLeastOneScope:
      "Please select at least one scope to include in this profile.",
    createFailed: "Failed to create profile.",
    updateFailed: "Failed to update profile."
  },
  infoDialog: {
    title: "Profile Manager Feature",
    description:
      "Save, load, and switch between customized extension configurations",
    useful1: "Saving current extension states as reusable profiles",
    useful2: "Switching between different configs for work, study, or research",
    useful3: "Backing up and restoring extension data via JSON export/import",
    useful4:
      "Customizing which scopes (Batch, Extractor, Block, Redirect, Instance) to save",
    step1: "Click + Create to create a new profile with selective scopes",
    step2:
      "Click the Save button on any profile card to update its saved snapshot from your current workspace",
    step3:
      "Click the Load button to apply only that profile's included scopes without overwriting unselected ones",
    step4:
      "Use the options menu (...) to edit details/scopes, export, or delete",
    feature1:
      "Granular scope selection: Batch URL, Extractor, Block Site, Redirect, Instances",
    feature2: "Import & export profiles as standard JSON backup files",
    feature3: "Active profile visual indicator with quick sync",
    feature4: "Automatic timestamp tracking for all modifications"
  },
  confirm: {
    saveTitle: "Update profile \"{{name}}\"?",
    saveDescription:
      "Overwrite saved snapshot for: {{scopes}} with your current workspace state?",
    saveConfirm: "Save Snapshot",
    loadTitle: "Load profile \"{{name}}\"?",
    loadDescription:
      "This will replace the following scope(s) in your current workspace: {{scopes}}. Unselected scopes will be kept intact.",
    loadConfirm: "Load Profile",
    deleteTitle: "Delete profile \"{{name}}\"?",
    deleteDescription:
      "Are you sure you want to delete profile \"{{name}}\"? This action cannot be undone.",
    deleteConfirm: "Delete Profile"
  },
  toasts: {
    imported: "Imported {{count}} profile(s).",
    invalidJson: "Invalid profile JSON file.",
    noProfilesToExport: "No profiles to export."
  },
  validation: {
    nameRequired: "Profile name is required.",
    nameMinLength: "Profile name must be at least 2 characters.",
    nameDuplicate: "Profile name already exists."
  },
  messages: {
    createdAndActivated: "Created and activated \"{{name}}\".",
    notFound: "Profile not found.",
    updated: "Updated profile \"{{name}}\".",
    snapshotSaveFailed: "Failed to update profile snapshot.",
    snapshotSaved: "Saved current workspace to \"{{name}}\".",
    applyStateFailed: "Failed to apply profile state.",
    restoreInstancesFailed: "Failed to restore profile instances.",
    activated: "Activated profile \"{{name}}\".",
    activateFailed: "Failed to activate profile.",
    deleteFailed: "Failed to delete profile.",
    deleted: "Deleted profile \"{{name}}\".",
    noValidProfilesInJson: "No valid profiles found in JSON file.",
    importSaveFailed: "Failed to save imported profiles."
  },
  importPage: {
    documentTitle: "Import Profiles - Heta",
    dropzoneAria: "Upload JSON file",
    dropzoneHint:
      "Click to select a .json file or drag and drop it here. Supports both v1 and v2 profile exports."
  }
} as const
