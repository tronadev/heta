export const deRedirect = {
  title: "Weiterleitungen",
  aboutTitle: "Über Weiterleitungen",
  addBar: {
    fromPlaceholder: "Quellmuster (z. B. *.ads.com)",
    toPlaceholder: "Ziel-URL (z. B. google.com)",
    preservePathAria: "Pfad und Query behalten",
    preservePathOn: "Pfad, Query & Hash behalten: AN",
    preservePathOff: "Pfad, Query & Hash behalten: AUS",
    bulkTitle: "Mehrere Weiterleitungsregeln hinzufügen"
  },
  sort: {
    source: "Quell-URL",
    target: "Ziel-URL",
    date: "Änderungsdatum",
    status: "Status"
  },
  item: {
    fromPlaceholder: "Quellmuster",
    toPlaceholder: "Ziel-URL",
    selectAria: "{{url}} auswählen",
    keepPathBadge: "Pfad behalten",
    preservePathOnAria: "Pfad beibehalten für {{url}} deaktivieren",
    preservePathOffAria: "Pfad beibehalten für {{url}} aktivieren",
    preservePathOnTitle: "Pfad, Query & Hash behalten: AN (klicken für AUS)",
    preservePathOffTitle: "Pfad, Query & Hash behalten: AUS (klicken für AN)",
    saveEdit: "Änderung speichern",
    cancelEdit: "Bearbeitung abbrechen",
    disableTitle: "Diese Weiterleitungsregel deaktivieren",
    enableTitle: "Diese Weiterleitungsregel aktivieren",
    editTitle: "Regel bearbeiten",
    removeTitle: "Regel entfernen"
  },
  empty: {
    title: "Noch keine Weiterleitungsregeln",
    description: "Füge oben ein Muster hinzu, um zu starten.",
    noMatchTitle: "Keine passenden Regeln",
    noMatchDescription: "Keine Regeln entsprechen dem aktuellen Statusfilter."
  },
  bulkDialog: {
    title: "Mehrere Weiterleitungsregeln hinzufügen",
    description:
      "Eine Regel pro Zeile eingeben (fromUrl und toUrl durch Leerzeichen getrennt)",
    label: "Regelliste (fromUrl toUrl)",
    hint: "Tipp: Ziel-URLs ohne http:// oder https:// erhalten automatisch https://.",
    keepPath: "Pfad & Query behalten",
    confirm: "Regeln hinzufügen",
    confirmTitle: "Regeln hinzufügen (Strg+Enter)"
  },
  infoDialog: {
    title: "Weiterleitungs-Funktion",
    description:
      "Anfragen automatisch von einem URL-Muster zu einem anderen weiterleiten",
    useful1: "Alte Domains auf neue Ziele weiterleiten",
    useful2: "Werbung oder Tracker auf leere Seiten weiterleiten",
    useful3: "Eigene Kurzbefehle für häufig besuchte Seiten erstellen",
    useful4: "Tracking-URLs zu datenschutzfreundlichen Alternativen weiterleiten",
    step1: "Quell-URL-Muster eingeben (unterstützt Platzhalter mit *)",
    step2: "Ziel-URL eingeben (ohne Protokoll wird https:// ergänzt)",
    step3: "Auf + Hinzufügen klicken oder Enter drücken",
    step4: "Änderungen werden automatisch mit den Browserregeln synchronisiert",
    feature1: "Unterstützt Wildcard-Muster (*.example.com oder example.com)",
    feature2: "Mehrere Regeln auf einmal hinzufügen",
    feature3: "Regeln direkt bearbeiten oder ein-/ausschalten",
    feature4: "Sofortige Synchronisation mit Declarative Net Request"
  },
  confirm: {
    removeTitle: "Weiterleitungsregel entfernen?",
    removeDescription:
      "Möchtest du die Regel von „{{fromUrl}}“ nach „{{toUrl}}“ wirklich entfernen?",
    disableSelectedTitle: "{{count}} ausgewählte Regel(n) deaktivieren?",
    disableSelectedDescription:
      "Dadurch wird die Weiterleitung für {{count}} aktive ausgewählte Regel(n) pausiert.",
    enableSelectedTitle: "{{count}} ausgewählte Regel(n) aktivieren?",
    enableSelectedDescription:
      "Dadurch wird die Weiterleitung für {{count}} pausierte ausgewählte Regel(n) wieder aktiviert.",
    deleteSelectedTitle: "{{count}} ausgewählte Regel(n) entfernen?",
    deleteSelectedDescription:
      "Dadurch werden {{count}} ausgewählte Regel(n) aus deinen Einstellungen entfernt."
  },
  toasts: {
    emptySource: "Quell-URL darf nicht leer sein.",
    emptyTarget: "Ziel-URL darf nicht leer sein.",
    invalidRule: "Ungültige Regel.",
    noValidRules: "Keine gültigen Weiterleitungsregeln angegeben.",
    bulkAddedAll: {
      one: "{{count}} Weiterleitungsregel hinzugefügt.",
      other: "{{count}} Weiterleitungsregeln hinzugefügt."
    },
    bulkAddedPartial: {
      one: "{{count}} Regel hinzugefügt · {{skipped}}.",
      other: "{{count}} Regeln hinzugefügt · {{skipped}}."
    },
    bulkAddedNone: "Keine Weiterleitungsregeln hinzugefügt: {{skipped}}."
  },
  validation: {
    emptySource: "Quell-URL darf nicht leer sein.",
    emptyTarget: "Ziel-URL darf nicht leer sein.",
    minSegments: "Quell-URL-Muster muss mindestens zwei Segmente enthalten.",
    invalidSourceFormat: "Format des Quell-URL-Musters ist ungültig.",
    invalidTargetUrl: "Ziel-URL ist ungültig.",
    duplicate: "Diese Weiterleitungsregel existiert bereits."
  }
} as const
