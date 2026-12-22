export const deFreezeTab = {
  title: "Aktiver Tab-Schutz",
  toolbar: {
    infoAria: "Moduserklärung und Hilfe",
    infoTitle: "Moduserklärung & Hilfe",
    openAria: "In geschütztem Tab öffnen",
    openTitle: "In geschütztem Tab öffnen",
    refreshAria: "Tab-Status aktualisieren",
    refreshTitle: "Tab-Status aktualisieren"
  },
  hostAccess: {
    warning:
      "Website-Zugriff wird für die Regeln „Einfrieren“ und „Anti-Redirect“ benötigt.",
    grantButton: "Zugriff erlauben",
    granted: "Website-Zugriff erteilt.",
    required: "Website-Zugriff ist für den Tab-Schutz erforderlich."
  },
  noHttpTab:
    "Bitte wähle eine aktive Webseite (http/https), um den Einfrier-Schutz zu aktivieren.",
  modes: {
    freeze: {
      label: "Einfrieren",
      shortLabel: "Einfrieren",
      description:
        "Strikte Sperre: Blockiert Links, Formulare & Weiterleitungen",
      activeStatusLabel: "Aktiv: Vollständige Navigationssperre",
      openButtonLabel: "Eingefroren öffnen",
      openDescription:
        "Sperrt den Tab sofort. Blockiert Navigation & Weiterleitungen."
    },
    "anti-redirect": {
      label: "Anti-Redirect",
      shortLabel: "Anti-Redirect",
      description:
        "Smarte Sperre: Blockiert Auto-Redirects, erlaubt Klicks",
      activeStatusLabel: "Aktiv: Anti-Redirect-Schutz",
      openButtonLabel: "Mit Anti-Redirect öffnen",
      openDescription:
        "Blockiert Auto-Redirects, erlaubt interaktive Link-Klicks."
    }
  },
  unlockTab: "Entsperren",
  unlockAll: "Alle entsperren",
  list: {
    title: "Geschützte Tabs",
    loading: "Geschützte Tabs werden geladen...",
    emptyTitle: "Derzeit keine gesperrten Tabs",
    emptyDescription:
      "Wähle einen Tab und aktiviere Einfrieren oder Anti-Redirect, um ungewollte Navigation zu verhindern.",
    editAria: "URL für {{target}} bearbeiten",
    editTitle: "Gesperrte URL bearbeiten",
    switchAria: "Zu {{target}} wechseln",
    switchTitle: "Zu diesem Tab wechseln",
    unlockAria: "{{target}} entsperren",
    unlockTitle: "Tab entsperren"
  },
  openDialog: {
    title: "In geschütztem Tab öffnen",
    description: "Neue URL direkt mit Schutzmodus starten",
    targetUrlLabel: "Ziel-URL:",
    urlPlaceholder: "z. B. https://example.com",
    urlHint:
      "Domain oder vollständige URL eingeben. https:// wird bei Bedarf ergänzt.",
    selectModeLabel: "Schutzmodus wählen:",
    invalidUrl: "Bitte eine gültige http/https-URL eingeben.",
    openFailed: "Geschützter Tab konnte nicht geöffnet werden.",
    launchFailed: "Geschützter Tab konnte nicht gestartet werden."
  },
  editDialog: {
    title: "Geschützte URL bearbeiten",
    descriptionWithTitle: "Gesperrte URL für „{{title}}“ ändern",
    descriptionFallback: "Gesperrte URL für diesen geschützten Tab ändern",
    lockedUrlLabel: "Gesperrte URL:",
    urlPlaceholder: "z. B. https://example.com",
    urlHint: "https:// wird automatisch ergänzt, falls es fehlt.",
    navigateCheckbox: "Tab zur neuen URL navigieren",
    saveUrl: "URL speichern",
    invalidUrl: "Bitte eine gültige http/https-URL eingeben.",
    updateFailed: "Gesperrte URL konnte nicht aktualisiert werden."
  },
  infoDialog: {
    title: "Einfrieren & Schutzmodi",
    description:
      "Tabs sperren, um Weiterleitungen zu blockieren oder den Zustand zu bewahren",
    freezeTitle: "Einfrieren-Modus [Badge: F]",
    freezeIntro:
      "Sperrt den Tab strikt auf der aktuellen URL mithilfe von Declarative-Net-Request-Regeln.",
    freezePoint1:
      "Blockiert Hauptnavigationen inkl. Weiterleitungen auf derselben Domain und HTTP 302.",
    freezePoint2:
      "Blockiert Navigationslinks (a[href], area[href]), Formular-Submits und Meta-Refresh.",
    freezePoint3:
      "Steuerelemente auf der Seite wie Videos, Dropdowns und Checkboxen bleiben nutzbar.",
    antiTitle: "Anti-Redirect-Modus [Badge: A]",
    antiIntro:
      "Smarter Schutzmodus, der echte Klicks von automatischen Weiterleitungen unterscheidet.",
    antiPoint1:
      "Blockiert Auto-Redirects (JS-Weiterleitungen, künstliche Klicks, Meta-Refresh, Timer).",
    antiPoint2:
      "Erlaubt echte Klicks, Formulare, Adressleiste, Lesezeichen sowie Vor/Zurück.",
    antiPoint3:
      "Aktualisiert die gesperrte Ziel-URL automatisch bei aktiver Navigation.",
    badgeTitle: "Symbol-Badge-Anzeige:",
    badgeDescription:
      "Das Erweiterungssymbol zeigt ein oranges F für Einfrieren oder ein violettes A für Anti-Redirect, wenn ein geschützter Tab aktiv ist."
  },
  confirm: {
    unlockTitle: "Geschützten Tab entsperren?",
    unlockDescription: "Schutz für „{{title}}“ deaktivieren?",
    thisTabFallback: "diesen Tab",
    unlockAllTitle: "Alle geschützten Tabs entsperren?",
    unlockAllDescription:
      "Schutz für alle {{count}} geschützten Tab(s) deaktivieren?"
  },
  toasts: {
    updateFailed: "Einfrier-Status konnte nicht aktualisiert werden.",
    unlockFailed: "Tab konnte nicht entsperrt werden.",
    unlockAllFailed: "Tabs konnten nicht entsperrt werden.",
    switchFailed: "Wechsel zum Tab fehlgeschlagen."
  },
  messages: {
    applyRuleFailed:
      "Browser-Schutzregel konnte nicht angewendet werden. Prüfe die Website-Zugriffsrechte.",
    saveStateFailed: "Tab-Schutzstatus konnte nicht gespeichert werden.",
    openTabFailed: "Es konnte kein neuer Browser-Tab geöffnet werden.",
    applyRuleNewTabFailed:
      "Schutzregel konnte nicht angewendet werden. Prüfe die Website-Berechtigungen.",
    tabOpenedRuleFailed:
      "Tab geöffnet, aber die Schutzregel konnte nicht angewendet werden. Prüfe die Website-Berechtigungen.",
    persistNewTabFailed:
      "Schutzstatus für den neuen Tab konnte nicht gespeichert werden.",
    navigateFailed: "Geschützter Tab konnte nicht navigiert werden.",
    entryNotFound: "Eintrag für den geschützten Tab wurde nicht gefunden.",
    updateRuleFailed:
      "Browser-Schutzregel konnte nicht aktualisiert werden. Prüfe die Website-Zugriffsrechte.",
    saveUpdatedUrlFailed:
      "Aktualisierte Schutz-URL konnte nicht gespeichert werden.",
    unlockedTabs: "{{count}} Tab(s) entsperrt.",
    noProtectedTabs: "Keine geschützten Tabs zum Entsperren.",
    unlockAllFailed: "Alle geschützten Tabs konnten nicht entsperrt werden.",
    updateProtectionFailed: "Tab-Schutz konnte nicht aktualisiert werden.",
    cannotFreezeNonWeb: "Nicht-Webseiten können nicht eingefroren werden."
  }
} as const
