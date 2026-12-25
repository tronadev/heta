export const frRedirect = {
  title: "Redirections",
  aboutTitle: "À propos des redirections",
  addBar: {
    fromPlaceholder: "Motif source (ex. *.ads.com)",
    toPlaceholder: "URL cible (ex. google.com)",
    preservePathAria: "Conserver le chemin et les paramètres",
    preservePathOn: "Conserver chemin, requête et ancre : OUI",
    preservePathOff: "Conserver chemin, requête et ancre : NON",
    bulkTitle: "Ajouter plusieurs règles de redirection (ajout groupé)"
  },
  sort: {
    source: "URL source",
    target: "URL cible",
    date: "Date de modif.",
    status: "Statut"
  },
  item: {
    fromPlaceholder: "Motif source",
    toPlaceholder: "URL cible",
    selectAria: "Sélectionner {{url}}",
    keepPathBadge: "garder chemin",
    preservePathOnAria: "Désactiver la conservation du chemin pour {{url}}",
    preservePathOffAria: "Activer la conservation du chemin pour {{url}}",
    preservePathOnTitle:
      "Conserver chemin, requête et ancre : OUI (cliquer pour désactiver)",
    preservePathOffTitle:
      "Conserver chemin, requête et ancre : NON (cliquer pour activer)",
    saveEdit: "Enregistrer la modification",
    cancelEdit: "Annuler la modification",
    disableTitle: "Désactiver cette règle de redirection",
    enableTitle: "Activer cette règle de redirection",
    editTitle: "Modifier la règle",
    removeTitle: "Retirer la règle"
  },
  empty: {
    title: "Aucune règle de redirection",
    description: "Ajoutez un motif de redirection ci-dessus pour commencer.",
    noMatchTitle: "Aucune règle correspondante",
    noMatchDescription: "Aucune règle ne correspond au filtre de statut actuel."
  },
  bulkDialog: {
    title: "Ajouter plusieurs règles de redirection",
    description:
      "Saisissez chaque règle sur une nouvelle ligne (fromUrl et toUrl séparées par une espace)",
    label: "Liste des règles (fromUrl toUrl)",
    hint: "Astuce : les URL cibles sans http:// ni https:// seront automatiquement préfixées avec https://.",
    keepPath: "Garder le chemin et la requête",
    confirm: "Ajouter les règles",
    confirmTitle: "Ajouter les règles (Ctrl+Entrée)"
  },
  infoDialog: {
    title: "Fonctionnalité Redirections",
    description:
      "Rediriger automatiquement les requêtes d'un motif d'URL vers un autre",
    useful1: "Rediriger d'anciens domaines vers de nouvelles destinations",
    useful2:
      "Bloquer des pubs ou traqueurs en redirigeant vers une page vierge",
    useful3: "Créer des raccourcis vers vos pages fréquemment visitées",
    useful4:
      "Rediriger des URL de suivi vers des alternatives respectueuses de la vie privée",
    step1: "Saisissez le motif d'URL source (joker * pris en charge)",
    step2:
      "Saisissez l'URL cible (https:// est ajouté si le protocole est omis)",
    step3: "Cliquez sur + Ajouter ou appuyez sur Entrée",
    step4:
      "Les modifications sont synchronisées automatiquement avec les règles réseau",
    feature1:
      "Prise en charge des jokers (*.example.com ou example.com)",
    feature2: "Ajout groupé de plusieurs règles de redirection à la fois",
    feature3: "Édition en ligne et activation/désactivation par règle",
    feature4:
      "Synchronisation automatique immédiate avec Declarative Net Request"
  },
  confirm: {
    removeTitle: "Retirer la règle de redirection ?",
    removeDescription:
      "Voulez-vous vraiment retirer la règle de « {{fromUrl}} » vers « {{toUrl}} » ?",
    disableSelectedTitle: "Désactiver {{count}} règle(s) sélectionnée(s) ?",
    disableSelectedDescription:
      "Cela mettra en pause la redirection pour {{count}} règle(s) active(s) sélectionnée(s).",
    enableSelectedTitle: "Activer {{count}} règle(s) sélectionnée(s) ?",
    enableSelectedDescription:
      "Cela réactivera la redirection pour {{count}} règle(s) en pause sélectionnée(s).",
    deleteSelectedTitle: "Retirer {{count}} règle(s) sélectionnée(s) ?",
    deleteSelectedDescription:
      "Cela retirera {{count}} règle(s) sélectionnée(s) de vos paramètres."
  },
  toasts: {
    emptySource: "L'URL source ne peut pas être vide.",
    emptyTarget: "L'URL cible ne peut pas être vide.",
    invalidRule: "Règle invalide.",
    noValidRules: "Aucune règle de redirection valide fournie.",
    bulkAddedAll: {
      one: "{{count}} règle de redirection ajoutée.",
      other: "{{count}} règles de redirection ajoutées."
    },
    bulkAddedPartial: {
      one: "{{count}} règle ajoutée · {{skipped}}.",
      other: "{{count}} règles ajoutées · {{skipped}}."
    },
    bulkAddedNone: "Aucune règle de redirection ajoutée : {{skipped}}."
  },
  validation: {
    emptySource: "L'URL source ne peut pas être vide.",
    emptyTarget: "L'URL cible ne peut pas être vide.",
    minSegments:
      "Le motif d'URL source doit comporter au moins deux segments.",
    invalidSourceFormat: "Le format du motif d'URL source est invalide.",
    invalidTargetUrl: "L'URL cible est invalide.",
    duplicate: "Cette règle de redirection existe déjà."
  }
} as const
