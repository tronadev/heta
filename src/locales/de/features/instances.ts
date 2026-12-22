export const deInstances = {
  title: "Sitzungsmanager",
  aboutTitle: "Über Sitzungen",
  capsule: {
    instances: {
      one: "{{count}} Sitzung",
      other: "{{count}} Sitzungen"
    },
    tabs: {
      one: "{{count}} Tab",
      other: "{{count}} Tabs"
    },
    groups: {
      one: "{{count}} Gruppe",
      other: "{{count}} Gruppen"
    },
    clickToView: "Zum Ansehen klicken",
    empty: "Keine Tabs in dieser Sitzung gespeichert.",
    untitledGroup: "Unbenannte Gruppe",
    more: "... und {{count}} weitere"
  },
  card: {
    linkedTitle: "Mit dem Browser-Kontextmenü verknüpft",
    recentlySavedTitle: "Zuletzt gespeichert",
    recentlyOpenedTitle: "Zuletzt geöffnet",
    addTabTitle: "Aktiven Tab hinzufügen (offen lassen)",
    pushTabTitle: "Aktiven Tab verschieben (hinzufügen & schließen)",
    popTabTitle: "Tab holen (obersten öffnen & entfernen)",
    saveTabsTitle:
      "Alle offenen Tabs und Gruppen dieses Fensters in dieser Sitzung speichern",
    openTabsTitle: "Tabs aus dieser Sitzung öffnen",
    openInBatch: "Im Stapel öffnen",
    linkMenu: "Mit Menü verknüpfen",
    unlinkMenu: "Verknüpfung lösen",
    empty: "Leer"
  },
  empty: {
    title: "Noch keine gespeicherten Sitzungen",
    descriptionPrefix: "Klicke auf ",
    descriptionHighlight: "+ Erstellen",
    descriptionSuffix: ", um deinen Arbeitsbereich zu sichern."
  },
  formDialog: {
    createTitle: "Neue Sitzung erstellen",
    editTitle: "Sitzung bearbeiten",
    createDescription: "Arbeitsbereich-Tabs als Snapshot speichern",
    editDescription: "Name, Farbmarkierung und Symbol anpassen",
    nameLabel: "Sitzungsname",
    namePlaceholder: "z. B. Recherche, Projekt, Tägliches Lesen",
    colorLabel: "Farbe",
    iconLabel: "Symbol",
    withCurrentTabs: "Mit aktuell offenen Tabs & Gruppen erstellen",
    createButton: "Sitzung erstellen",
    invalidName: "Ungültiger Sitzungsname.",
    createFailed: "Sitzung konnte nicht erstellt werden.",
    updateFailed: "Sitzung konnte nicht aktualisiert werden."
  },
  openDialog: {
    title: "„{{name}}“ öffnen",
    titleFallback: "Sitzung öffnen",
    description: "Wähle, wie {{summary}} wiederhergestellt werden soll",
    descriptionFallback: "Öffnen-Modus wählen",
    tabGroupsUnsupported:
      "Die Tab-Groups-API wird in dieser Browserversion nicht unterstützt.",
    flattenGroups: {
      one: "Fasst {{count}} gespeicherte Gruppe zu einer zusammen.",
      other: "Fasst {{count}} gespeicherte Gruppen zu einer zusammen."
    },
    confirm: "Tabs öffnen",
    modes: {
      append: {
        label: "Anhängen",
        description:
          "Gespeicherte Tabs im aktuellen Fenster öffnen (behält Gruppen)."
      },
      replace: {
        label: "Alle ersetzen",
        description:
          "Nicht angeheftete Tabs ersetzen (angeheftete bleiben erhalten)."
      },
      group: {
        label: "Neue Gruppe",
        description:
          "Alle Tabs in einer neuen Gruppe mit dem Sitzungsnamen öffnen."
      },
      newWindow: {
        label: "Neues Fenster",
        description: "Tabs in neuem Fenster öffnen (behält Gruppen)."
      }
    }
  },
  selectDialog: {
    title: "Zu vorhandener Sitzung hinzufügen",
    description: "Sitzung wählen, um {{count}} URL(s) anzuhängen",
    noInstances: "Keine Sitzungen gefunden. Erstelle zuerst eine neue Sitzung.",
    tabCount: "{{count}} Tab(s)"
  },
  preview: {
    title: "Sitzung: {{name}}",
    titleFallback: "Tabs",
    description: "Gespeicherte Tabs in „{{name}}“",
    instanceFallback: "Sitzung",
    countLabel: "Tabs"
  },
  infoDialog: {
    title: "Sitzungs-Verwaltung",
    description: "Mehrere Tab-Arbeitsbereiche erstellen, speichern & öffnen",
    useful1: "Verschiedene Projekte, Themen oder Workflows ordnen",
    useful2: "Schnell zwischen Tab-Sammlungen wechseln",
    useful3: "Bestimmte Tab-Konfigurationen sichern & wiederherstellen",
    useful4: "Mehrere Browser-Sitzungen effizient verwalten",
    step1: "Klicke auf + Erstellen, um eine neue Sitzung anzulegen",
    step2:
      "Nutze Speichern, um offene Tabs und Tab-Gruppen als Snapshot zu sichern",
    step3:
      "Nutze Öffnen für Anhängen, Alle ersetzen, Neue Gruppe (fasst Gruppen zusammen) oder Neues Fenster",
    step4: "Sitzungen jederzeit bearbeiten oder löschen",
    feature1: "Behält Titel, Farben und eingeklappten Zustand von Tab-Gruppen",
    feature2: "Farbige Tags und Symbole zur schnellen Erkennung",
    feature3: "Vorschau der Tab- und Gruppenanzahl je Sitzung",
    feature4: "Kennzeichnung zuletzt gespeicherter und geöffneter Sitzungen",
    feature5: "Merkt sich automatisch den zuletzt genutzten Öffnen-Modus"
  },
  confirm: {
    overwriteTitle: "„{{name}}“ überschreiben?",
    overwriteDescription:
      "Dadurch werden alle {{count}} gespeicherten Tab(s) in „{{name}}“ durch die Tabs und Gruppen des aktuellen Fensters ersetzt.",
    overwriteConfirm: "Überschreiben",
    deleteTitle: "Sitzung „{{name}}“ löschen?",
    deleteDescription:
      "Diese Sitzung und alle {{count}} gespeicherten Tab(s) werden dauerhaft gelöscht.",
    deleteWarning:
      "Alle {{count}} gespeicherten Tabs in dieser Sitzung werden unwiderruflich entfernt.",
    deleteConfirm: "Sitzung löschen",
    openInBatchTitle: "In Stapel-Links öffnen?",
    openInBatchDescription:
      "Alle {{count}} URL(s) aus „{{name}}“ in Stapel-Links laden und zum Stapel-Tab wechseln?",
    openInBatchConfirm: "Im Stapel öffnen",
    emptyTitle: "Tabs in „{{name}}“ leeren?",
    emptyDescription:
      "Dadurch werden alle {{count}} gespeicherten Tab(s) entfernt. Die Sitzung selbst bleibt erhalten.",
    emptyConfirm: "Sitzung leeren"
  },
  toasts: {
    noSavedTabs: "Sitzung „{{name}}“ enthält keine gespeicherten Tabs.",
    noTabsForBatch:
      "„{{name}}“ enthält keine Tabs zum Öffnen im Stapel.",
    alreadyEmpty: "„{{name}}“ ist bereits leer.",
    updateFailed: "Sitzung konnte nicht aktualisiert werden."
  },
  validation: {
    nameRequired: "Sitzungsname ist erforderlich.",
    nameMinLength: "Sitzungsname muss mindestens 2 Zeichen lang sein."
  },
  messages: {
    created: "Sitzung „{{name}}“ erstellt.",
    createFailed: "Sitzung konnte nicht erstellt werden.",
    noTabsToSave: "Keine Tabs zum Speichern verfügbar.",
    notFound: "Sitzung nicht gefunden.",
    saveFailed: "Sitzung konnte nicht gespeichert werden.",
    savedTabs: "{{count}} Tab(s) gespeichert.",
    savedTabsWithGroups: "{{count}} Tab(s) gespeichert ({{groupCount}} Gruppe(n)).",
    noTabs: "Diese Sitzung enthält keine Tabs.",
    openFailed: "Tabs konnten nicht geöffnet werden.",
    openedAppend: "{{count}} Tab(s) angehängt.",
    openedReplace: "Arbeitsbereich durch {{count}} Tab(s) ersetzt.",
    openedGroup: "{{count}} Tab(s) in einer neuen Tab-Gruppe geöffnet.",
    openedNewWindow: "{{count}} Tab(s) in einem neuen Fenster geöffnet.",
    noValidActiveTab: "Kein gültiger Web-Tab aktiv.",
    updateFailed: "Sitzung konnte nicht aktualisiert werden.",
    pushedTab: "Tab in „{{name}}“ verschoben.",
    addedTab: "Tab zu „{{name}}“ hinzugefügt.",
    noValidUrls: "Keine gültigen URLs zum Hinzufügen.",
    addedUrls: "{{count}} URL(s) zu „{{name}}“ hinzugefügt.",
    noTabsToPop: "Sitzung enthält keine Tabs zum Holen.",
    poppedTab: "Tab „{{title}}“ geholt.",
    emptyFailed: "Sitzung konnte nicht geleert werden.",
    emptiedTabs: "Alle Tabs in „{{name}}“ geleert.",
    deleteFailed: "Sitzung konnte nicht gelöscht werden.",
    deleted: "Sitzung „{{name}}“ gelöscht.",
    unlinkedMenu: "Verknüpfung von „{{name}}“ mit dem Kontextmenü gelöst.",
    unlinkedMenuGeneric: "Verknüpfung der Sitzung mit dem Kontextmenü gelöst.",
    linkedMenu: "„{{name}}“ mit dem Browser-Kontextmenü verknüpft!",
    linkedMenuGeneric: "Sitzung mit dem Browser-Kontextmenü verknüpft!"
  }
} as const
