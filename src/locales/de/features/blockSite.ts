export const deBlockSite = {
  title: "Website-Blocker",
  aboutTitle: "Über Website-Sperren",
  addBar: {
    placeholder:
      "Domain oder URL sperren (z. B. example.com oder site.com/pfad)",
    bulkTitle: "Mehrere Domains / URLs hinzufügen",
    blockDomain: "Domain sperren",
    blockDomainDesc: "Gesamte Domain sperren (*.site.com)",
    blockUrlPath: "URL-Pfad sperren",
    blockUrlPathDesc: "Nur Pfad sperren (ohne Parameter)"
  },
  sort: {
    name: "Name",
    date: "Änderungsdatum",
    status: "Status"
  },
  item: {
    selectAria: "{{domain}} auswählen",
    saveEdit: "Änderung speichern",
    cancelEdit: "Bearbeitung abbrechen",
    disableTitle: "Sperre für diese Domain deaktivieren",
    enableTitle: "Sperre für diese Domain aktivieren",
    editTitle: "Domain bearbeiten",
    removeTitle: "Domain entfernen"
  },
  empty: {
    title: "Noch keine gesperrten Domains",
    description: "Füge oben eine Domain hinzu, um zu starten.",
    noMatchTitle: "Keine passenden Domains",
    noMatchDescription: "Keine Domains entsprechen dem aktuellen Statusfilter."
  },
  bulkDialog: {
    title: "Mehrere Domains / URLs hinzufügen",
    description: "Mehrere Domains oder URL-Pfade einfügen (eine pro Zeile)",
    label: "Domain- & URL-Musterliste",
    hint: "Duplikate oder ungültige Einträge werden automatisch gemeldet.",
    confirm: "Domains hinzufügen",
    confirmTitle: "Domains hinzufügen (Strg+Enter)"
  },
  infoDialog: {
    title: "Website-Sperrfunktion",
    description: "Zugriff auf bestimmte Domains browserweit verhindern",
    useful1: "Werbe- und Tracking-Domains blockieren",
    useful2: "Ablenkende Websites sperren",
    useful3: "Konzentriertes Arbeiten ermöglichen",
    useful4: "Schädliche oder unerwünschte Seiten blockieren",
    step1: "Domains über das Eingabefeld oben zur Sperrliste hinzufügen",
    step2: "Änderungen werden automatisch als Browser-Sperrregeln angewendet",
    step3: "Der Browser blockiert aktiv Verbindungen zu diesen Domains",
    step4: "Sowohl eingehende als auch ausgehende Anfragen werden blockiert",
    feature1:
      "Hauptdomains und alle Subdomains sperren (z. B. example.com sperrt www.example.com)",
    feature2: "Alle Ressourcentypen blockieren (Seiten, Skripte, Bilder usw.)",
    feature3: "Domains bearbeiten, umschalten oder entfernen",
    feature4: "Mehrere Domains per Mehrfachauswahl verwalten"
  },
  confirm: {
    removeTitle: "Gesperrte Domain entfernen?",
    removeDescription:
      "Möchtest du „{{domain}}“ wirklich freigeben und entfernen?",
    disableSelectedTitle: "{{count}} ausgewählte Domain(s) deaktivieren?",
    disableSelectedDescription:
      "Dadurch wird die Sperre für {{count}} aktive ausgewählte Domain(s) pausiert.",
    enableSelectedTitle: "{{count}} ausgewählte Domain(s) aktivieren?",
    enableSelectedDescription:
      "Dadurch wird die Sperre für {{count}} pausierte ausgewählte Domain(s) wieder aktiviert.",
    deleteSelectedTitle: "{{count}} ausgewählte Domain(s) entfernen?",
    deleteSelectedDescription:
      "Dadurch werden {{count}} ausgewählte Domain(s) entfernt und der Zugriff wieder freigegeben."
  },
  toasts: {
    invalidPattern: "Ungültige Domain oder ungültiges URL-Muster.",
    invalidDomain: "Ungültige Domain.",
    invalidActiveTab: "Der aktive Tab hat keine gültige HTTP-URL.",
    extractDomainFailed:
      "Domain konnte nicht aus dem aktiven Tab extrahiert werden.",
    extractPathFailed:
      "URL-Pfad konnte nicht aus dem aktiven Tab extrahiert werden.",
    blockedDomain: "Domain „{{domain}}“ gesperrt.",
    blockedPath: "URL-Pfad „{{path}}“ gesperrt.",
    noValidDomains: "Keine gültigen Domains angegeben.",
    bulkAddedAll: {
      one: "{{count}} Domain gesperrt.",
      other: "{{count}} Domains gesperrt."
    },
    bulkAddedPartial: {
      one: "{{count}} Domain gesperrt · {{skipped}}.",
      other: "{{count}} Domains gesperrt · {{skipped}}."
    },
    bulkAddedNone: "Keine Domains gesperrt: {{skipped}}."
  },
  validation: {
    empty: "Eingabe darf nicht leer sein.",
    invalidHost: "Ungültige Domain/Host im URL-Muster.",
    minSegments:
      "Domain muss mindestens zwei Segmente haben (z. B. example.com).",
    invalidFormat: "Domain-Format ist ungültig.",
    duplicate: "Diese Domain oder dieses Muster ist bereits gesperrt."
  }
} as const
