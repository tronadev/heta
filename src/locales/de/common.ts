export const deCommon = {
  actions: {
    add: "Hinzufügen",
    addMultiple: "Mehrere hinzufügen",
    apply: "Übernehmen",
    back: "Zurück",
    cancel: "Abbrechen",
    clear: "Leeren",
    clearAll: "Alle leeren",
    close: "Schließen",
    confirm: "Bestätigen",
    continue: "Weiter",
    copy: "Kopieren",
    copyAll: "Alle kopieren",
    copied: "Kopiert!",
    copiedUrl: "URL kopiert",
    create: "Erstellen",
    delete: "Löschen",
    deleteSelected: "Auswahl löschen",
    deleteSelectedConfirm: "Auswahl löschen",
    disableSelected: "Auswahl deaktivieren",
    disableSelectedConfirm: "Auswahl deaktivieren",
    download: "Herunterladen",
    edit: "Bearbeiten",
    enableSelected: "Auswahl aktivieren",
    enableSelectedConfirm: "Auswahl aktivieren",
    export: "Exportieren",
    import: "Importieren",
    load: "Laden",
    moreOptions: "Weitere Optionen",
    open: "Öffnen",
    refresh: "Aktualisieren",
    remove: "Entfernen",
    reset: "Zurücksetzen",
    resetFilter: "Filter zurücksetzen",
    save: "Speichern",
    saveChanges: "Änderungen speichern",
    selectAll: "Alle auswählen",
    show: "Anzeigen",
    unpin: "Lösen"
  },
  states: {
    adding: "Wird hinzugefügt...",
    creating: "Wird erstellt...",
    loading: "Wird geladen...",
    opening: "Wird geöffnet...",
    saving: "Wird gespeichert...",
    modifiedAt: "Geändert: {{date}}",
    none: "(keine)"
  },
  bulk: {
    actions: "Massenaktionen",
    actionsCount: "Massenaktionen ({{count}})",
    selectAll: "Alle auswählen",
    clearSelection: "Auswahl aufheben",
    invertSelection: "Auswahl umkehren",
    duplicates: {
      one: "{{count}} Duplikat",
      other: "{{count}} Duplikate"
    },
    invalid: "{{count}} ungültig",
    addedAll: "{{action}} {{count}} {{entity}}.",
    addedPartial: "{{action}} {{count}} · {{skipped}}.",
    addedNone: "Keine {{entity}} hinzugefügt: {{skipped}}."
  },
  sortFilter: {
    label: "Sortieren & Filtern",
    sortBy: "Sortieren nach",
    status: "Status",
    reset: "Zurücksetzen",
    asc: "Aufst.",
    desc: "Abst.",
    all: "Alle",
    active: "Aktiv",
    disabled: "Deaktiviert",
    paused: "Pausiert",
    oldest: "Älteste",
    newest: "Neueste",
    aToZ: "A–Z",
    zToA: "Z–A"
  },
  modal: {
    close: "Schließen",
    closeWithKey: "Schließen (`)",
    closeWithKeys: "Schließen (` oder Esc)"
  },
  dialog: {
    usefulFor: "Nützlich für:",
    howToUse: "Verwendung:",
    features: "Funktionen:",
    keyFeatures: "Hauptfunktionen:"
  },
  counts: {
    selected: "{{count}} ausgewählt",
    active: "{{count}} aktiv",
    total: "{{count}} gesamt"
  },
  preview: {
    noItems: "Keine Einträge zum Anzeigen vorhanden."
  }
} as const
