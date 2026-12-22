export const frFreezeTab = {
  title: "Protection de l'onglet actif",
  toolbar: {
    infoAria: "Explication des modes et aide",
    infoTitle: "Explication des modes et aide",
    openAria: "Ouvrir dans un onglet protégé",
    openTitle: "Ouvrir dans un onglet protégé",
    refreshAria: "Actualiser l'état de l'onglet",
    refreshTitle: "Actualiser l'état de l'onglet"
  },
  hostAccess: {
    warning:
      "L'accès aux sites web est requis pour les règles de verrouillage et Anti-redirection.",
    grantButton: "Autoriser l'accès",
    granted: "Accès aux sites web autorisé.",
    required: "L'accès aux sites web est requis pour protéger l'onglet."
  },
  noHttpTab:
    "Sélectionnez une page web active (http/https) pour activer la protection par verrouillage.",
  modes: {
    freeze: {
      label: "Mode Verrouillage",
      shortLabel: "Verrou",
      description:
        "Verrou strict : bloque liens, formulaires et redirections",
      activeStatusLabel: "Actif : verrouillage complet de la navigation",
      openButtonLabel: "Ouvrir en mode Verrouillage",
      openDescription:
        "Verrouille l'onglet immédiatement. Bloque navigations et redirections."
    },
    "anti-redirect": {
      label: "Anti-redirection",
      shortLabel: "Anti-redir.",
      description:
        "Verrou intelligent : bloque les redirections auto, autorise les clics",
      activeStatusLabel: "Actif : garde anti-redirection",
      openButtonLabel: "Ouvrir avec Anti-redirection",
      openDescription:
        "Bloque les redirections auto, autorise les clics manuels sur les liens."
    }
  },
  unlockTab: "Déverrouiller",
  unlockAll: "Tout déverrouiller",
  list: {
    title: "Onglets protégés",
    loading: "Chargement des onglets protégés...",
    emptyTitle: "Aucun onglet verrouillé",
    emptyDescription:
      "Ouvrez un onglet et choisissez Verrouillage ou Anti-redirection pour le protéger des navigations indésirables.",
    editAria: "Modifier l'URL pour {{target}}",
    editTitle: "Modifier l'URL verrouillée",
    switchAria: "Aller à {{target}}",
    switchTitle: "Basculer vers cet onglet",
    unlockAria: "Déverrouiller {{target}}",
    unlockTitle: "Déverrouiller l'onglet"
  },
  openDialog: {
    title: "Ouvrir dans un onglet protégé",
    description: "Ouvrir une nouvelle URL avec protection immédiate",
    targetUrlLabel: "URL cible :",
    urlPlaceholder: "ex. https://example.com",
    urlHint:
      "Saisissez un domaine ou une URL complète. Le protocole (https://) sera ajouté si omis.",
    selectModeLabel: "Choisir le mode de protection :",
    invalidUrl: "Veuillez saisir une URL http/https valide.",
    openFailed: "Impossible d'ouvrir l'onglet protégé.",
    launchFailed: "Échec du lancement de l'onglet protégé."
  },
  editDialog: {
    title: "Modifier l'URL protégée",
    descriptionWithTitle: "Mettre à jour l'URL verrouillée pour « {{title}} »",
    descriptionFallback:
      "Mettre à jour l'URL verrouillée pour cet onglet protégé",
    lockedUrlLabel: "URL verrouillée :",
    urlPlaceholder: "ex. https://example.com",
    urlHint: "Le protocole (https://) sera ajouté si omis.",
    navigateCheckbox: "Naviguer vers la nouvelle URL",
    saveUrl: "Enregistrer l'URL",
    invalidUrl: "Veuillez saisir une URL http/https valide.",
    updateFailed: "Échec de la mise à jour de l'URL verrouillée."
  },
  infoDialog: {
    title: "Verrouillage d'onglet et modes de protection",
    description:
      "Verrouiller des onglets pour bloquer les redirections ou figer la page",
    freezeTitle: "Mode Verrouillage [Badge : F]",
    freezeIntro:
      "Verrouille strictement l'onglet sur son URL actuelle via les règles Declarative Net Request.",
    freezePoint1:
      "Bloque les navigations principales, y compris les redirections sur le même domaine et les HTTP 302.",
    freezePoint2:
      "Bloque les liens (a[href], area[href]), soumissions de formulaires et balises meta refresh.",
    freezePoint3:
      "Les contrôles internes (lecture vidéo, menus déroulants, cases à cocher) restent utilisables.",
    antiTitle: "Mode Anti-redirection [Badge : A]",
    antiIntro:
      "Mode intelligent distinguant les actions de l'utilisateur des redirections automatiques.",
    antiPoint1:
      "Bloque les redirections auto (JS location, clics synthétiques, meta refresh, minuteurs).",
    antiPoint2:
      "Autorise vos clics de liens, formulaires, barre d'adresse, favoris et boutons précédent/suivant.",
    antiPoint3:
      "Met à jour automatiquement l'URL verrouillée lorsque vous naviguez volontairement.",
    badgeTitle: "Indicateur sur la barre d'outils :",
    badgeDescription:
      "L'icône affiche un badge F orange pour le mode Verrouillage ou A violet pour le mode Anti-redirection lorsque l'onglet actif est protégé."
  },
  confirm: {
    unlockTitle: "Déverrouiller l'onglet protégé ?",
    unlockDescription: "Désactiver la protection pour « {{title}} » ?",
    thisTabFallback: "cet onglet",
    unlockAllTitle: "Déverrouiller tous les onglets protégés ?",
    unlockAllDescription:
      "Désactiver la protection pour les {{count}} onglet(s) protégé(s) ?"
  },
  toasts: {
    updateFailed: "Échec de la mise à jour de l'état de verrouillage.",
    unlockFailed: "Échec du déverrouillage de l'onglet.",
    unlockAllFailed: "Échec du déverrouillage des onglets.",
    switchFailed: "Impossible de basculer vers l'onglet."
  },
  messages: {
    applyRuleFailed:
      "Impossible d'appliquer la règle de protection. Vérifiez l'accès aux sites.",
    saveStateFailed: "Échec de l'enregistrement de l'état de protection.",
    openTabFailed: "Impossible d'ouvrir un nouvel onglet.",
    applyRuleNewTabFailed:
      "Impossible d'appliquer la règle de protection. Vérifiez les autorisations de sites.",
    tabOpenedRuleFailed:
      "Onglet ouvert, mais la règle de protection n'a pas pu être appliquée. Vérifiez les autorisations.",
    persistNewTabFailed:
      "Échec de l'enregistrement de la protection pour le nouvel onglet.",
    navigateFailed: "Échec de la navigation dans l'onglet protégé.",
    entryNotFound: "Entrée d'onglet protégé introuvable.",
    updateRuleFailed:
      "Impossible de mettre à jour la règle de protection. Vérifiez l'accès aux sites.",
    saveUpdatedUrlFailed: "Échec de l'enregistrement de l'URL mise à jour.",
    unlockedTabs: "{{count}} onglet(s) déverrouillé(s).",
    noProtectedTabs: "Aucun onglet protégé à déverrouiller.",
    unlockAllFailed: "Échec du déverrouillage de tous les onglets protégés.",
    updateProtectionFailed:
      "Échec de la mise à jour de la protection de l'onglet.",
    cannotFreezeNonWeb: "Impossible de verrouiller des pages non web."
  }
} as const
