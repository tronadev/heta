export const frBatchUrl = {
  title: "Liens en lot",
  linkCount: {
    one: "({{count}} lien)",
    other: "({{count}} liens)"
  },
  linkCountBare: {
    one: "{{count}} lien",
    other: "{{count}} liens"
  },
  toolbar: {
    addActiveTab: "Ajouter l'URL de l'onglet actif à la liste",
    addActiveTabLocked:
      "Impossible d'ajouter des URL pendant l'ouverture en lot",
    addedActiveTab: "URL de l'onglet actif ajoutée",
    importPattern: "Importer par motif",
    clearLinks: "Effacer les liens"
  },
  textarea: {
    placeholder: "Collez des URL ici (une par ligne) ou importez par motif...",
    lockedTitle:
      "Ouverture en lot en cours. Réinitialisez la progression pour modifier les URL.",
    lockedBadge: "Verrouillé (en cours)"
  },
  controls: {
    sizeLabel: "Taille :",
    openAll: "TOUT",
    openEach: "UN PAR UN",
    resetProgress: "Réinitialiser la progression",
    settingsTitle: "Paramètres du lot",
    settingsButtonTitle: "Paramètres d'ouverture en lot",
    openModeLabel: "Mode d'ouverture :",
    modes: {
      normal: "Normal",
      antiRedirect: "Anti-redirection",
      freeze: "Verrouillage"
    },
    modeDescriptions: {
      normal: "Ouverture standard des onglets sans protection.",
      antiRedirect:
        "Bloque les redirections automatiques tout en autorisant les clics.",
      freeze: "Fige strictement chaque onglet ouvert sur son URL de destination."
    },
    moreActionsTitle: "Plus d'actions pour les URL actuelles",
    addToInstance: "Ajouter à une session",
    createInstance: "Créer une nouvelle session",
    blockDomains: "Bloquer les domaines",
    blockUrlPaths: "Bloquer les chemins d'URL",
    openedProgress:
      "Lot {{batch}} sur {{totalBatches}} ouvert ({{opened}}/{{total}})",
    readyProgress: "Prêt ({{count}} URL au total)"
  },
  patternDialog: {
    title: "Importer par motif",
    step1Desc: "Configurez le motif d'URL et la plage d'ID",
    step2Desc: "Prévisualisez et confirmez l'importation",
    urlPatternLabel: "Motif d'URL",
    urlPatternPlaceholder: "https://example.com/item/{id}",
    prependWwwTitle: "Ajouter https://www. au début",
    insertIdTitle: "Insérer le paramètre {id}",
    idRangeLabel: "Plage d'ID",
    startIdPlaceholder: "ID de début",
    endIdPlaceholder: "ID de fin",
    shiftRangeTitle: "Décaler la plage vers l'avant",
    previewLabel: "Aperçu des URL générées",
    previewMore: "... (+{{count}} autres URL) ...",
    continueTitle: "Continuer (Ctrl+Entrée)",
    importTitle: "Importer (Ctrl+Entrée)",
    importButton: "Importer {{count}} URL",
    noUrlsGenerated: "Aucune URL n'a été générée.",
    generateFailed: "Échec de la génération des URL."
  },
  confirm: {
    clearTitle: "Effacer toutes les URL ?",
    clearDescription: "Cela supprimera les {{count}} URL de la liste en lot.",
    clearConfirm: "Effacer les URL",
    blockDomainsTitle: "Bloquer les domaines extraits ?",
    blockDomainsDescription:
      "{{count}} domaine(s) unique(s) trouvé(s) dans les URL actuelles. Voulez-vous les ajouter à votre liste de blocage ?",
    blockDomainsConfirm: "Bloquer les domaines",
    blockPathsTitle: "Bloquer les chemins d'URL extraits ?",
    blockPathsDescription:
      "{{count}} chemin(s) d'URL unique(s) trouvé(s) dans les URL actuelles. Voulez-vous les ajouter à votre liste de blocage ?",
    blockPathsConfirm: "Bloquer les chemins"
  },
  toasts: {
    allOpenedReset:
      "Toutes les URL sont déjà ouvertes. Réinitialisation de la progression.",
    invalidActiveTab: "L'onglet actif n'a pas d'URL HTTP valide.",
    urlAlreadyInList: "Cette URL est déjà dans la liste.",
    getActiveTabFailed: "Impossible d'obtenir l'onglet actif.",
    noValidDomains: "Aucun domaine valide n'a pu être extrait des URL.",
    noValidPaths: "Aucun chemin d'URL valide n'a pu être extrait des URL.",
    domainsAlreadyBlocked:
      "Tous les domaines extraits sont déjà dans la liste de blocage.",
    pathsAlreadyBlocked:
      "Tous les chemins d'URL extraits sont déjà dans la liste de blocage.",
    addedDomains: "{{count}} nouveau(x) domaine(s) ajouté(s) au blocage.",
    addedPaths: "{{count}} nouveau(x) chemin(s) d'URL ajouté(s) au blocage.",
    addedToInstance: "URL ajoutées à la session « {{name}} ».",
    addToInstanceFailed: "Échec de l'ajout des URL à la session.",
    createdInstance: "Session « {{name}} » créée avec {{count}} URL.",
    createInstanceFailed: "Échec de la création de la session."
  },
  validation: {
    patternRequired: "Le motif d'URL est requis.",
    missingPlaceholder: "Le motif doit contenir {id}.",
    invalidNumbers: "Les ID de début et de fin doivent être des nombres valides.",
    startGreaterThanEnd:
      "L'ID de début doit être inférieur ou égal à l'ID de fin.",
    rangeTooLarge: "Plage trop grande (max 10 000 URL)."
  }
} as const
