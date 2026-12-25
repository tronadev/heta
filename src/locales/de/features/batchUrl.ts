export const deBatchUrl = {
  title: "Stapel-Links",
  linkCount: {
    one: "({{count}} Link)",
    other: "({{count}} Links)"
  },
  linkCountBare: {
    one: "{{count}} Link",
    other: "{{count}} Links"
  },
  toolbar: {
    addActiveTab: "Aktive Tab-URL zur Liste hinzufügen",
    addActiveTabLocked:
      "Während des Stapel-Öffnens können keine URLs hinzugefügt werden",
    addedActiveTab: "Aktive Tab-URL hinzugefügt",
    importPattern: "Aus Muster importieren",
    clearLinks: "Links leeren"
  },
  textarea: {
    placeholder:
      "URLs hier einfügen (eine pro Zeile) oder aus Muster importieren...",
    lockedTitle:
      "Stapel wird geöffnet. Fortschritt zurücksetzen, um URLs zu bearbeiten.",
    lockedBadge: "Gesperrt (läuft)"
  },
  controls: {
    sizeLabel: "Größe:",
    openAll: "ALLE",
    openEach: "JE",
    resetProgress: "Fortschritt zurücksetzen",
    settingsTitle: "Stapel-Einstellungen",
    settingsButtonTitle: "Einstellungen fürs Stapel-Öffnen",
    openModeLabel: "Öffnen-Modus:",
    modes: {
      normal: "Normal",
      antiRedirect: "Anti-Redirect",
      freeze: "Einfrieren"
    },
    modeDescriptions: {
      normal: "Standardmäßiges Öffnen ohne Schutz.",
      antiRedirect:
        "Blockiert automatische Weiterleitungen, erlaubt aber Benutzerklicks.",
      freeze: "Friert jeden geöffneten Tab strikt auf der Ziel-URL ein."
    },
    moreActionsTitle: "Weitere Aktionen für aktuelle URLs",
    addToInstance: "Zur Sitzung hinzufügen",
    createInstance: "Neue Sitzung erstellen",
    blockDomains: "Domains sperren",
    blockUrlPaths: "URL-Pfade sperren",
    openedProgress:
      "Stapel {{batch}} von {{totalBatches}} geöffnet ({{opened}}/{{total}})",
    readyProgress: "Bereit ({{count}} URLs gesamt)"
  },
  patternDialog: {
    title: "Aus Muster importieren",
    step1Desc: "URL-Muster und ID-Bereich konfigurieren",
    step2Desc: "Vorschau prüfen und Import bestätigen",
    urlPatternLabel: "URL-Muster",
    urlPatternPlaceholder: "https://example.com/item/{id}",
    prependWwwTitle: "https://www. voranstellen",
    insertIdTitle: "Platzhalter {id} einfügen",
    idRangeLabel: "ID-Bereich",
    startIdPlaceholder: "Start-ID",
    endIdPlaceholder: "End-ID",
    shiftRangeTitle: "Bereich nach vorne schieben",
    previewLabel: "Vorschau generierter URLs",
    previewMore: "... (+{{count}} weitere URLs) ...",
    continueTitle: "Weiter (Strg+Enter)",
    importTitle: "Importieren (Strg+Enter)",
    importButton: "{{count}} URLs importieren",
    noUrlsGenerated: "Es wurden keine URLs generiert.",
    generateFailed: "URLs konnten nicht generiert werden."
  },
  confirm: {
    clearTitle: "Alle URLs löschen?",
    clearDescription:
      "Dadurch werden alle {{count}} URLs aus der Stapelliste entfernt.",
    clearConfirm: "URLs löschen",
    blockDomainsTitle: "Extrahierte Domains sperren?",
    blockDomainsDescription:
      "{{count}} eindeutige Domain(s) gefunden. Zur Sperrliste hinzufügen?",
    blockDomainsConfirm: "Domains sperren",
    blockPathsTitle: "Extrahierte URL-Pfade sperren?",
    blockPathsDescription:
      "{{count}} eindeutige(r) URL-Pfad(e) gefunden. Zur Sperrliste hinzufügen?",
    blockPathsConfirm: "URL-Pfade sperren"
  },
  toasts: {
    allOpenedReset:
      "Alle URLs wurden bereits geöffnet. Fortschritt wird zurückgesetzt.",
    invalidActiveTab: "Der aktive Tab hat keine gültige HTTP-URL.",
    urlAlreadyInList: "Diese URL ist bereits in der Liste.",
    getActiveTabFailed: "Aktiver Tab konnte nicht abgerufen werden.",
    noValidDomains: "Keine gültigen Domains aus den URLs extrahierbar.",
    noValidPaths: "Keine gültigen URL-Pfade aus den URLs extrahierbar.",
    domainsAlreadyBlocked:
      "Alle extrahierten Domain(s) sind bereits gesperrt.",
    pathsAlreadyBlocked:
      "Alle extrahierten URL-Pfad(e) sind bereits gesperrt.",
    addedDomains: "{{count}} neue Domain(s) zur Sperrliste hinzugefügt.",
    addedPaths: "{{count}} neue(r) URL-Pfad(e) zur Sperrliste hinzugefügt.",
    addedToInstance: "URLs zur Sitzung „{{name}}“ hinzugefügt.",
    addToInstanceFailed: "URLs konnten nicht zur Sitzung hinzugefügt werden.",
    createdInstance: "Neue Sitzung „{{name}}“ mit {{count}} URL(s) erstellt.",
    createInstanceFailed: "Sitzung konnte nicht erstellt werden."
  },
  validation: {
    patternRequired: "URL-Muster ist erforderlich.",
    missingPlaceholder: "Das Muster muss den Platzhalter {id} enthalten.",
    invalidNumbers: "Start-ID und End-ID müssen gültige Zahlen sein.",
    startGreaterThanEnd: "Start-ID muss kleiner oder gleich End-ID sein.",
    rangeTooLarge: "Bereich zu groß (max. 10.000 URLs)."
  }
} as const
