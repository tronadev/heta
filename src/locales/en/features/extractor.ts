export const enExtractor = {
  title: "Export",
  capsule: {
    selected: "{{count}} selected",
    visible: {
      one: "{{count}} visible tab",
      other: "{{count}} visible tabs"
    }
  },
  toolbar: {
    selectAllVisible: "Select all visible",
    refreshTabs: "Refresh tabs",
    filterPlaceholder: "Filter URLs..."
  },
  untitled: "Untitled",
  empty: {
    title: "No tabs found",
    noMatch: "No tabs matching \"{{query}}\"",
    noTabs: "No tabs found in current window."
  },
  footer: {
    formatLabel: "Format:",
    editFormat: "Edit Format",
    rowCount: {
      one: "{{count}} row",
      other: "{{count}} rows"
    }
  },
  preview: {
    title: "Extracted Output Preview",
    description: "Formatted tab records based on current template",
    countLabel: "rows"
  },
  formatDialog: {
    title: "Export Format Template",
    description: "Customize format pattern for extracted tab rows",
    templateLabel: "Format Template",
    templatePlaceholder: "<id>. <name> - <url>",
    insertParamsLabel: "Insert Parameters",
    insertParamTitle: "Click to insert {{param}}",
    livePreviewLabel: "Live Preview (first 2 items)",
    previewPlaceholder: "Enter a valid format template to see preview",
    saveTemplate: "Save Template",
    saveTemplateTitle: "Save Template (Ctrl+Enter)",
    invalidTemplate: "Invalid template.",
    params: {
      id: "Index number (1, 2, 3...)",
      idp: "Zero-padded index (01, 02, 03...)",
      url: "Full URL of the tab",
      urlo: "Origin (scheme://host:port)",
      urlp: "URL Path (origin + pathname)",
      name: "Page title"
    }
  },
  validation: {
    empty: "Template must not be empty.",
    unsupportedParams: "Unsupported parameters: {{params}}"
  }
} as const
