export const frApp = {
  brand: "Heta",
  slogan: "Assistant d'onglets",
  name: "Heta - Assistant d'onglets",
  description:
    "Gérez sessions d'onglets et URL dans un seul espace : ouvrez, exportez, organisez, protégez et redirigez selon vos règles.",
  aboutSubtitle: "Assistant d'onglets et gestionnaire d'espaces",
  modes: {
    workspace: "Espace",
    activeTab: "Onglet actif",
    switchTo: "Passer à {{mode}}",
    switchToWorkspaceHint: "Passer à Espace (1)",
    switchToActiveTabHint: "Passer à Onglet actif (2)"
  },
  tabs: {
    "batch-url": "Lot",
    extractor: "Export",
    "block-site": "Blocage",
    redirect: "Redir.",
    instance: "Sessions",
    profiles: "Profils",
    "freeze-tab": "Verrou",
    "url-editor": "Éditeur URL"
  },
  toolbar: {
    shortcuts: "Raccourcis clavier",
    settings: "Paramètres de l'extension",
    about: "À propos de Heta"
  },
  donate: {
    title: "Soutenir le projet",
    comingSoon: "Lien bientôt disponible",
    buyMeACoffee: "Buy Me a Coffee",
    githubSponsors: "GitHub Sponsors",
    vietqr: "VietQR (Banque VN)",
    authorPage: "Page de don de l'auteur"
  },
  about: {
    author: "Auteur :",
    license: "Licence :",
    linksTitle: "Liens et mentions légales",
    sourceCode: "GitHub",
    changelog: "Journal des modifications",
    viewChangelog: "Voir le journal des modifications",
    permissionsTitle: "Autorisations",
    permissionsOptional: "facultatif",
    permissionsHosts: "Accès aux sites :",
    homePage: "Site web",
    terms: "Conditions d'utilisation",
    privacy: "Politique de confidentialité",
    attributionsTitle: "Licences open source",
    libraryCount: {
      one: "{{count}} bibliothèque",
      other: "{{count}} bibliothèques"
    }
  },
  shortcuts: {
    title: "Raccourcis clavier",
    description: "Navigation dans la fenêtre et raccourcis globaux",
    tabs: {
      popup: "Fenêtre",
      extension: "Extension"
    },
    popup: {
      switchWorkspace: {
        title: "Passer à Espace",
        description:
          "Afficher les outils Espace (Lot, Export, Blocage, Redir., Sessions, Profils)"
      },
      switchActiveTab: {
        title: "Passer à Onglet actif",
        description: "Afficher les outils Onglet actif (Verrou, Éditeur URL)"
      },
      prevTab: {
        title: "Onglet précédent",
        description: "Aller à l'onglet précédent du mode actuel"
      },
      nextTab: {
        title: "Onglet suivant",
        description: "Aller à l'onglet suivant du mode actuel"
      },
      closeDialog: {
        title: "Fermer la boîte de dialogue",
        description: "Fermer rapidement les fenêtres ou modales ouvertes"
      }
    },
    extension: {
      openPopup: {
        title: "Ouvrir Heta",
        description: "Ouvrir la fenêtre Heta - Assistant d'onglets depuis n'importe où"
      },
      toggleFreeze: {
        title: "Basculer le verrouillage (onglet actif)",
        description:
          "Activer ou désactiver la protection par verrouillage sur l'onglet http/https actif"
      },
      fallbackDescription: "Commande d'extension du navigateur",
      loading: "Chargement des raccourcis du navigateur...",
      empty: "Aucun raccourci d'extension n'est enregistré dans ce navigateur.",
      customize: "Personnaliser",
      footerDefault:
        "Modifiez les raccourcis globaux dans les paramètres du navigateur.",
      footerFirefoxManual:
        "Ouvrez about:addons -> Gérer les raccourcis des extensions.",
      footerChromiumManual: "Ouvrez {{url}} dans votre navigateur."
    }
  },
  settings: {
    title: "Paramètres",
    description: "Apparence, langue et menu contextuel",
    appearance: {
      title: "Apparence",
      themeLabel: "Thème",
      themeDescription: "Suivre le système ou forcer un thème",
      themes: {
        system: "Système",
        light: "Clair",
        dark: "Sombre"
      },
      languageLabel: "Langue",
      languageDescription: "Suivre la langue du navigateur ou choisir manuellement",
      languageAuto: "Auto ({{language}})"
    },
    contextMenu: {
      title: "Menu contextuel",
      modes: {
        cascading: "En cascade",
        flat: "À plat",
        hidden: "Masqué"
      },
      linkedInstance: {
        label: "Session liée",
        description: "Actions Ajouter, Déplacer et Extraire l'onglet"
      },
      protectCurrentTab: {
        label: "Protéger l'onglet actif",
        description: "Verrouillage, Anti-redirection, Retirer la protection"
      },
      openUrl: {
        label: "Ouvrir le lien protégé",
        description: "Affiché sur les liens et médias"
      },
      openSelection: {
        label: "Ouvrir la sélection protégée",
        description: "Affiché sur le texte sélectionné"
      }
    },
    redirect: {
      title: "Redirection",
      badgeLabel: "Afficher un badge temporaire",
      badgeDescription:
        "Fait clignoter brièvement un badge sur l'icône lorsqu'une règle de redirection se déclenche."
    },
    diagnostics: {
      title: "Diagnostics",
      urlInfoLabel: "Afficher l'URL détectée dans le menu contextuel",
      urlInfoDescription:
        "Ajoute 2 lignes d'info sous « Ouvrir Heta Helper » affichant la cible détectée et l'URL sélectionnée (max {{maxLength}} car.)."
    }
  }
} as const
