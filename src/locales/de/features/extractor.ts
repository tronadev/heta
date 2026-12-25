export const deExtractor = {
  title: "Export",
  capsule: {
    selected: "{{count}} ausgewählt",
    visible: {
      one: "{{count}} sichtbarer Tab",
      other: "{{count}} sichtbare Tabs"
    }
  },
  toolbar: {
    selectAllVisible: "Alle sichtbaren auswählen",
    refreshTabs: "Tabs aktualisieren",
    filterPlaceholder: "URLs filtern..."
  },
  untitled: "Ohne Titel",
  empty: {
    title: "Keine Tabs gefunden",
    noMatch: "Keine Tabs passend zu „{{query}}“",
    noTabs: "Keine Tabs im aktuellen Fenster gefunden."
  },
  footer: {
    formatLabel: "Format:",
    editFormat: "Format ändern",
    rowCount: {
      one: "{{count}} Zeile",
      other: "{{count}} Zeilen"
    }
  },
  preview: {
    title: "Export-Vorschau",
    description: "Formatierte Tab-Einträge gemäß aktuellem Muster",
    countLabel: "Zeilen"
  },
  formatDialog: {
    title: "Export-Formatvorlage",
    description: "Formatmuster für exportierte Tab-Zeilen anpassen",
    templateLabel: "Formatvorlage",
    templatePlaceholder: "<id>. <name> - <url>",
    insertParamsLabel: "Parameter einfügen",
    insertParamTitle: "Klicken, um {{param}} einzufügen",
    livePreviewLabel: "Live-Vorschau (erste 2 Einträge)",
    previewPlaceholder: "Gültige Vorlage eingeben, um Vorschau zu sehen",
    saveTemplate: "Vorlage speichern",
    saveTemplateTitle: "Vorlage speichern (Strg+Enter)",
    invalidTemplate: "Ungültige Vorlage.",
    params: {
      id: "Indexnummer (1, 2, 3...)",
      idp: "Index mit führender Null (01, 02, 03...)",
      url: "Vollständige URL des Tabs",
      urlo: "Origin (schema://host:port)",
      urlp: "URL-Pfad (origin + pathname)",
      name: "Seitentitel"
    }
  },
  validation: {
    empty: "Vorlage darf nicht leer sein.",
    unsupportedParams: "Nicht unterstützte Parameter: {{params}}"
  }
} as const
