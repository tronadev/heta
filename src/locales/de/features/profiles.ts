export const deProfiles = {
  title: "Profilmanager",
  aboutTitle: "Über den Profilmanager",
  header: {
    exportAllAria: "Alle Profile als JSON exportieren",
    exportEmptyTitle: "Keine Profile zum Exportieren",
    importTitle: "Profile aus JSON importieren"
  },
  capsule: {
    profiles: {
      one: "{{count}} Profil",
      other: "{{count}} Profile"
    }
  },
  card: {
    scopeCount: {
      one: "{{count}} Bereich",
      other: "{{count}} Bereiche"
    },
    includedScopesTitle: "Enthaltene Bereiche:\n{{items}}",
    noScopesTitle: "Keine Bereiche enthalten",
    saveAria: "Aktuellen Stand in {{name}} speichern",
    saveTitle: "Aktuellen Arbeitsbereich in diesem Profil speichern",
    reapplyAria: "Aktives Profil {{name}} erneut anwenden",
    loadAria: "Profil {{name}} laden",
    reapplyTitle: "Aktives Profil (klicken zum erneuten Anwenden)",
    loadTitle: "Dieses Profil laden / aktivieren",
    moreOptionsAria: "Weitere Optionen für {{name}}"
  },
  scopes: {
    batchUrl: {
      label: "Stapel-Links",
      description: "Stapel-Links",
      summaryUrls: "Stapel-Links ({{count}} URLs)",
      summaryPattern: "Stapel-Links (Muster)"
    },
    extractor: {
      label: "URL-Export",
      description: "URL-Export"
    },
    blockSite: {
      label: "Website-Blocker",
      description: "Website-Blocker"
    },
    redirect: {
      label: "Weiterleitungen",
      description: "Weiterleitungen"
    },
    instances: {
      label: "Sitzungen",
      description: "Sitzungen (Gespeicherte Arbeitsbereiche & Tabs)"
    },
    summaryCount: "{{label}} ({{count}})",
    summaryEmpty: "{{label}} (leer — leert aktuellen Stand)"
  },
  empty: {
    title: "Keine Profile vorhanden",
    descriptionPrefix: "Klicke auf ",
    createHighlight: "+ Erstellen",
    orText: " oder ",
    importHighlight: "Importieren",
    descriptionSuffix: ", um zu starten."
  },
  formDialog: {
    createTitle: "Neues Profil erstellen",
    editTitle: "Profil bearbeiten",
    createDescription: "Konfigurationen mit ausgewählten Bereichen sichern",
    editDescription: "Profildetails und enthaltene Bereiche anpassen",
    nameLabel: "Profilname",
    namePlaceholder: "z. B. Arbeit, Entwicklung, Shopping",
    descriptionLabel: "Beschreibung",
    optionalLabel: "(optional)",
    descriptionPlaceholder: "Notizen oder Details zu diesem Profil...",
    includedScopesLabel: "Enthaltene Bereiche",
    editScopesHint:
      "Abgewählte Bereiche werden entfernt; neu gewählte übernehmen den aktuellen Stand; unveränderte behalten ihren gespeicherten Snapshot.",
    createButton: "Profil erstellen",
    invalidName: "Ungültiger Profilname.",
    selectAtLeastOneScope:
      "Bitte wähle mindestens einen Bereich für dieses Profil aus.",
    createFailed: "Profil konnte nicht erstellt werden.",
    updateFailed: "Profil konnte nicht aktualisiert werden."
  },
  infoDialog: {
    title: "Profilmanager-Funktion",
    description:
      "Eigene Erweiterungskonfigurationen speichern, laden und umschalten",
    useful1: "Aktuelle Zustände als wiederverwendbare Profile speichern",
    useful2: "Zwischen Arbeit, Studium oder Recherche wechseln",
    useful3: "Daten per JSON-Export/-Import sichern & wiederherstellen",
    useful4:
      "Auswählen, welche Bereiche (Stapel, Export, Sperren, Weiterleiten, Sitzung) gesichert werden",
    step1: "Klicke auf + Erstellen, um ein Profil mit Bereichen anzulegen",
    step2:
      "Klicke auf Speichern, um den Snapshot aus dem aktuellen Stand zu aktualisieren",
    step3:
      "Klicke auf Laden, um nur die enthaltenen Bereiche anzuwenden, ohne andere zu überschreiben",
    step4:
      "Über das Menü (...) Details/Bereiche bearbeiten, exportieren oder löschen",
    feature1:
      "Feinkörnige Auswahl: Stapel, Export, Sperren, Weiterleiten, Sitzungen",
    feature2: "Import & Export als Standard-JSON-Backup",
    feature3: "Visuelle Anzeige des aktiven Profils mit schneller Sync",
    feature4: "Automatische Zeitstempel für alle Änderungen"
  },
  confirm: {
    saveTitle: "Profil „{{name}}“ aktualisieren?",
    saveDescription:
      "Gespeicherten Snapshot für {{scopes}} mit dem aktuellen Stand überschreiben?",
    saveConfirm: "Snapshot speichern",
    loadTitle: "Profil „{{name}}“ laden?",
    loadDescription:
      "Dadurch werden folgende Bereiche im aktuellen Arbeitsbereich ersetzt: {{scopes}}. Nicht gewählte Bereiche bleiben unverändert.",
    loadConfirm: "Profil laden",
    deleteTitle: "Profil „{{name}}“ löschen?",
    deleteDescription:
      "Möchtest du das Profil „{{name}}“ wirklich löschen? Dies kann nicht rückgängig gemacht werden.",
    deleteConfirm: "Profil löschen"
  },
  toasts: {
    imported: "{{count}} Profil(e) importiert.",
    invalidJson: "Ungültige Profil-JSON-Datei.",
    noProfilesToExport: "Keine Profile zum Exportieren."
  },
  validation: {
    nameRequired: "Profilname ist erforderlich.",
    nameMinLength: "Profilname muss mindestens 2 Zeichen lang sein.",
    nameDuplicate: "Ein Profil mit diesem Namen existiert bereits."
  },
  messages: {
    createdAndActivated: "„{{name}}“ erstellt und aktiviert.",
    notFound: "Profil nicht gefunden.",
    updated: "Profil „{{name}}“ aktualisiert.",
    snapshotSaveFailed: "Profil-Snapshot konnte nicht aktualisiert werden.",
    snapshotSaved: "Aktuellen Arbeitsbereich in „{{name}}“ gespeichert.",
    applyStateFailed: "Profilstatus konnte nicht angewendet werden.",
    restoreInstancesFailed:
      "Sitzungen des Profils konnten nicht wiederhergestellt werden.",
    activated: "Profil „{{name}}“ aktiviert.",
    activateFailed: "Profil konnte nicht aktiviert werden.",
    deleteFailed: "Profil konnte nicht gelöscht werden.",
    deleted: "Profil „{{name}}“ gelöscht.",
    noValidProfilesInJson: "Keine gültigen Profile in der JSON-Datei gefunden.",
    importSaveFailed: "Importierte Profile konnten nicht gespeichert werden."
  },
  importPage: {
    documentTitle: "Profile importieren - Heta",
    dropzoneAria: "JSON-Datei hochladen",
    dropzoneHint:
      "Klicken Sie, um eine .json-Datei auszuwählen, oder ziehen Sie sie hierher. Unterstützt Profil-Exporte im v1- und v2-Format."
  }
} as const
