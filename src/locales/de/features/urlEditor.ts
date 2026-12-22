export const deUrlEditor = {
  title: "URL-Editor",
  aboutTitle: "Über den URL-Editor",
  capsule: {
    params: {
      one: "{{count}} Parameter",
      other: "{{count}} Parameter"
    }
  },
  header: {
    clean: "Bereinigen",
    cleanCount: "Bereinigen ({{count}})",
    cleanTooltip: "URL bereinigen — {{actions}}{{rules}}",
    unwrapAction: "{{rule}} entpacken",
    cleanPathAction: "Tracking-Pfad bereinigen",
    removeParamsAction: {
      one: "{{count}} Tracking-Parameter entfernen",
      other: "{{count}} Tracking-Parameter entfernen"
    },
    reloadTitle: "URL aus aktivem Tab neu laden",
    reloadedTitle: "URL neu geladen"
  },
  form: {
    currentUrl: "Aktuelle URL",
    currentUrlPlaceholder: "https://example.com/path?query=1#section",
    scheme: "Schema",
    schemePlaceholder: "https",
    host: "Host",
    hostPlaceholder: "example.com",
    port: "Port",
    portPlaceholder: "443",
    path: "Pfad",
    pathPlaceholder: "/pfad/zur/ressource",
    fragment: "Fragment",
    fragmentPlaceholder: "abschnitts-name"
  },
  queryParams: {
    title: "Query-Parameter",
    clearAll: "Alle leeren",
    clearAllTitle: "Alle Query-Parameter entfernen",
    addParameter: "Parameter hinzufügen",
    keyPlaceholder: "Schlüssel",
    valuePlaceholder: "Wert",
    keyAria: "Schlüssel für Parameter {{index}}",
    valueAria: "Wert für Parameter {{index}}",
    removeAria: "Parameter {{name}} entfernen",
    removeTitle: "Parameter entfernen",
    empty: "Keine Query-Parameter. Klicke auf „Parameter hinzufügen“."
  },
  preview: {
    title: "Vorschau",
    unpin: "Lösen",
    pinToBottom: "Unten anheften",
    unpinTitle: "Vorschau von unten lösen",
    pinTitle: "Vorschau unten anheften",
    empty: "Keine Vorschau verfügbar"
  },
  footer: {
    copyPreview: "Vorschau kopieren",
    applyToTab: "Auf Tab anwenden",
    applyTitle: "Auf aktiven Tab anwenden (Strg+Enter)"
  },
  infoDialog: {
    title: "URL-Editor-Funktion",
    description:
      "URL zerlegen, Tracking-Parameter entfernen, Teile bearbeiten und neu bauen",
    useful1: "Schema — Protokoll (https, http)",
    useful2: "Host — Domainname oder IP-Adresse (example.com)",
    useful3: "Port — Optionale Portnummer (z. B. 443, 8080)",
    useful4: "Pfad — Ressourcenpfad (z. B. /app/dashboard)",
    useful5: "Query-Parameter — Schlüssel/Wert-Paare dynamisch bearbeiten",
    useful6: "Fragment — Ankerteil nach #",
    step1:
      "Vollständige URL oben eingeben/einfügen oder Komponenten unten anpassen",
    step2:
      "Bei erkannten Tracking-Parametern oder Redirect-Wrappern auf Bereinigen klicken",
    step3: "Einzelne Query-Parameter (Schlüssel & Wert) verwalten",
    step4:
      "Mit Strg + Enter (oder Cmd + Enter) sofort auf den aktiven Tab anwenden",
    step5: "Über Vorschau kopieren die erstellte URL in die Zwischenablage legen",
    feature1: "Lädt automatisch die URL des aktiven Tabs beim Öffnen",
    feature2:
      "Sofortiges Zerlegen der URL in bearbeitbare Felder mit Live-Vorschau",
    feature3:
      "Bereinigen-Schaltfläche für globale Tracking-Parameter und bekannte Seiten (Google, YouTube, Amazon, Shopee, Facebook, X, TikTok, Reddit u. a.)",
    feature4:
      "Automatische Einfrieren-Integration bei geschützten Tabs",
    feature5:
      "Feste Aktionsleiste für schnelles Kopieren und Navigieren"
  },
  confirm: {
    clearTitle: "Alle Parameter entfernen?",
    clearDescription: {
      one: "Alle {{count}} Query-Parameter entfernen? Dies kann nicht rückgängig gemacht werden.",
      other:
        "Alle {{count}} Query-Parameter entfernen? Dies kann nicht rückgängig gemacht werden."
    },
    clearConfirm: "Alle leeren"
  },
  toasts: {
    noActiveTabReload: "Keine aktive Tab-URL zum Neuladen.",
    cleaned: "URL bereinigt: {{details}}.",
    cleanedUnwrap: "{{rule}} entpackt",
    cleanedPath: "Pfad bereinigt",
    cleanedParams: {
      one: "{{count}} Tracking-Parameter entfernt",
      other: "{{count}} Tracking-Parameter entfernt"
    },
    pinSaveFailed: "Einstellung zum Anheften konnte nicht gespeichert werden.",
    copyFailed: "URL konnte nicht kopiert werden."
  },
  validation: {
    invalidCurrentUrl:
      "Gib eine gültige vollständige URL inklusive Schema ein (z. B. https://example.com).",
    decomposeFailed:
      "Die URL des aktiven Tabs konnte nicht in Standardteile zerlegt werden.",
    invalidScheme:
      "Das Schema muss mit einem Buchstaben beginnen und gültige URL-Zeichen verwenden.",
    blockedScheme:
      "Das Schema „{{scheme}}:“ ist aus Sicherheitsgründen blockiert.",
    hostRequired: "Host ist erforderlich.",
    invalidHostChars:
      "Der Host darf keine Leerzeichen, Schrägstriche oder ein Schema-Präfix enthalten.",
    portNotSupported: "Port wird für „{{scheme}}:“-URLs nicht unterstützt.",
    invalidPortRange: "Der Port muss eine Zahl zwischen 1 und 65535 sein.",
    invalidSyntax: "Ungültige Host- oder URL-Syntax.",
    enterValidUrl: "Gib eine gültige URL zum Anwenden ein."
  },
  messages: {
    invalidUrl: "Bitte eine gültige URL eingeben.",
    noActiveTab: "Kein aktiver Tab verfügbar.",
    unlockBeforeNonHttp:
      "Entsperre den Einfrier-Schutz für diesen Tab, bevor du zu einer Nicht-HTTP-URL navigierst.",
    updateFreezeFailed:
      "URL für den Einfrier-Schutz konnte nicht aktualisiert werden.",
    appliedAndUpdatedFreeze:
      "Angewendet und URL für den Einfrier-Schutz aktualisiert.",
    applyFailed: "URL konnte nicht auf den aktiven Tab angewendet werden.",
    applied: "Auf aktiven Tab angewendet."
  }
} as const
