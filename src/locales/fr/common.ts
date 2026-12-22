export const frCommon = {
  actions: {
    add: "Ajouter",
    addMultiple: "Ajout multiple",
    apply: "Appliquer",
    back: "Retour",
    cancel: "Annuler",
    clear: "Effacer",
    clearAll: "Tout effacer",
    close: "Fermer",
    confirm: "Confirmer",
    continue: "Continuer",
    copy: "Copier",
    copyAll: "Tout copier",
    copied: "Copié !",
    copiedUrl: "URL copiée",
    create: "Créer",
    delete: "Supprimer",
    deleteSelected: "Supprimer la sélection",
    deleteSelectedConfirm: "Supprimer la sélection",
    disableSelected: "Désactiver la sélection",
    disableSelectedConfirm: "Désactiver la sélection",
    download: "Télécharger",
    edit: "Modifier",
    enableSelected: "Activer la sélection",
    enableSelectedConfirm: "Activer la sélection",
    export: "Exporter",
    import: "Importer",
    load: "Charger",
    moreOptions: "Plus d'options",
    open: "Ouvrir",
    refresh: "Actualiser",
    remove: "Retirer",
    reset: "Réinitialiser",
    resetFilter: "Réinitialiser le filtre",
    save: "Enregistrer",
    saveChanges: "Enregistrer",
    selectAll: "Tout sélectionner",
    show: "Afficher",
    unpin: "Détacher"
  },
  states: {
    adding: "Ajout...",
    creating: "Création...",
    loading: "Chargement...",
    opening: "Ouverture...",
    saving: "Enregistrement...",
    modifiedAt: "Modifié : {{date}}",
    none: "(aucun)"
  },
  bulk: {
    actions: "Actions groupées",
    actionsCount: "Actions groupées ({{count}})",
    selectAll: "Tout sélectionner",
    clearSelection: "Tout désélectionner",
    invertSelection: "Inverser la sélection",
    duplicates: {
      one: "{{count}} doublon",
      other: "{{count}} doublons"
    },
    invalid: "{{count}} invalide(s)",
    addedAll: "{{action}} {{count}} {{entity}}.",
    addedPartial: "{{action}} {{count}} · {{skipped}}.",
    addedNone: "Aucun ajout ({{entity}}) : {{skipped}}."
  },
  sortFilter: {
    label: "Trier et filtrer",
    sortBy: "Trier par",
    status: "Statut",
    reset: "Réinitialiser",
    asc: "Croiss.",
    desc: "Décroiss.",
    all: "Tous",
    active: "Actifs",
    disabled: "Désactivés",
    paused: "En pause",
    oldest: "Plus anciens",
    newest: "Plus récents",
    aToZ: "A–Z",
    zToA: "Z–A"
  },
  modal: {
    close: "Fermer",
    closeWithKey: "Fermer (`)",
    closeWithKeys: "Fermer (` ou Échap)"
  },
  dialog: {
    usefulFor: "Utile pour :",
    howToUse: "Comment utiliser :",
    features: "Fonctionnalités :",
    keyFeatures: "Fonctionnalités clés :"
  },
  counts: {
    selected: "{{count}} sélectionné(s)",
    active: "{{count}} actif(s)",
    total: "{{count}} au total"
  },
  preview: {
    noItems: "Aucun élément à afficher."
  }
} as const
