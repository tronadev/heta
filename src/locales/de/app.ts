export const deApp = {
  brand: "Heta",
  slogan: "Tab-Helfer",
  name: "Heta - Tab-Helfer",
  description:
    "Tab-Sitzungen und URLs im Browser verwalten: Tabs per Regeln öffnen, exportieren, ordnen, schützen und umleiten.",
  aboutSubtitle: "Tab-Helfer & Arbeitsbereich-Organisator",
  modes: {
    workspace: "Arbeitsbereich",
    activeTab: "Aktiver Tab",
    switchTo: "Zu {{mode}} wechseln",
    switchToWorkspaceHint: "Zu Arbeitsbereich wechseln (1)",
    switchToActiveTabHint: "Zu Aktiver Tab wechseln (2)"
  },
  tabs: {
    "batch-url": "Stapel",
    extractor: "Export",
    "block-site": "Sperren",
    redirect: "Weiterleiten",
    instance: "Sitzung",
    profiles: "Profile",
    "freeze-tab": "Einfrieren",
    "url-editor": "URL-Editor"
  },
  toolbar: {
    shortcuts: "Tastenkürzel",
    settings: "Einstellungen",
    about: "Über Heta"
  },
  donate: {
    title: "Projekt unterstützen",
    comingSoon: "Link folgt bald",
    buyMeACoffee: "Buy Me a Coffee",
    githubSponsors: "GitHub Sponsors",
    vietqr: "VietQR (VN-Bank)",
    authorPage: "Spendenseite des Autors"
  },
  about: {
    author: "Autor:",
    license: "Lizenz:",
    linksTitle: "Links & Rechtliches",
    sourceCode: "GitHub",
    changelog: "Änderungsprotokoll",
    viewChangelog: "Änderungsprotokoll ansehen",
    permissionsTitle: "Berechtigungen",
    permissionsOptional: "optional",
    permissionsHosts: "Host-Zugriff:",
    homePage: "Startseite",
    terms: "Nutzungsbedingungen",
    privacy: "Datenschutz",
    attributionsTitle: "Open-Source-Lizenzen",
    libraryCount: {
      one: "{{count}} Bibliothek",
      other: "{{count}} Bibliotheken"
    }
  },
  shortcuts: {
    title: "Tastenkürzel",
    description: "Popup-Navigation und globale Erweiterungskürzel",
    tabs: {
      popup: "Popup",
      extension: "Erweiterung"
    },
    popup: {
      switchWorkspace: {
        title: "Zu Arbeitsbereich wechseln",
        description:
          "Zu Arbeitsbereich-Werkzeugen wechseln (Stapel, Export, Sperren, Weiterleiten, Sitzung, Profile)"
      },
      switchActiveTab: {
        title: "Zu Aktiver Tab wechseln",
        description:
          "Zu Aktiver-Tab-Werkzeugen wechseln (Einfrieren, URL-Editor)"
      },
      prevTab: {
        title: "Vorheriger Tab",
        description: "Zum vorherigen Tab im aktuellen Modus wechseln"
      },
      nextTab: {
        title: "Nächster Tab",
        description: "Zum nächsten Tab im aktuellen Modus wechseln"
      },
      closeDialog: {
        title: "Dialog schließen",
        description: "Geöffnete Dialoge oder Fenster schnell schließen"
      }
    },
    extension: {
      openPopup: {
        title: "Heta-Popup öffnen",
        description: "Das Heta - Tab-Helfer Popup überall öffnen"
      },
      toggleFreeze: {
        title: "Einfrieren umschalten (Aktiver Tab)",
        description:
          "Einfrier-Schutz für den aktiven http/https-Tab aktivieren oder lösen"
      },
      fallbackDescription: "Befehl der Browser-Erweiterung",
      loading: "Browser-Tastenkürzel werden geladen...",
      empty: "In diesem Browser sind keine Erweiterungskürzel registriert.",
      customize: "Anpassen",
      footerDefault: "Globale Kürzel in den Browser-Einstellungen anpassen.",
      footerFirefoxManual:
        "Öffne about:addons -> Erweiterungsverknüpfungen verwalten.",
      footerChromiumManual: "Öffne {{url}} in deinem Browser."
    }
  },
  settings: {
    title: "Einstellungen",
    description: "Darstellung, Sprache & Kontextmenü",
    appearance: {
      title: "Darstellung",
      themeLabel: "Design",
      themeDescription: "Systemdesign folgen oder manuell festlegen",
      themes: {
        system: "System",
        light: "Hell",
        dark: "Dunkel"
      },
      languageLabel: "Sprache",
      languageDescription: "Browsersprache folgen oder manuell wählen",
      languageAuto: "Auto ({{language}})"
    },
    contextMenu: {
      title: "Kontextmenü",
      modes: {
        cascading: "Verschachtelt",
        flat: "Flach",
        hidden: "Ausgeblendet"
      },
      linkedInstance: {
        label: "Verknüpfte Sitzung",
        description: "Tab hinzufügen, verschieben und öffnen"
      },
      protectCurrentTab: {
        label: "Aktiven Tab schützen",
        description: "Einfrieren, Anti-Redirect, Schutz aufheben"
      },
      openUrl: {
        label: "Link geschützt öffnen",
        description: "Bei Links und Medien verfügbar"
      },
      openSelection: {
        label: "Auswahl geschützt öffnen",
        description: "Bei markiertem Text verfügbar"
      }
    },
    redirect: {
      title: "Weiterleitung",
      badgeLabel: "Kurzes Badge bei Weiterleitung anzeigen",
      badgeDescription:
        "Zeigt kurz ein Badge auf dem Erweiterungssymbol an, wenn eine Weiterleitungsregel greift."
    },
    diagnostics: {
      title: "Diagnose",
      urlInfoLabel: "Erkannte URL-Infos im Kontextmenü anzeigen",
      urlInfoDescription:
        "Fügt 2 Info-Einträge unter „Heta-Helfer öffnen“ hinzu, die Ziel- und Auswahl-URL zeigen (max. {{maxLength}} Zeichen)."
    }
  }
} as const
