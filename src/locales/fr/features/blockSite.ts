export const frBlockSite = {
  title: "Blocage de sites",
  aboutTitle: "À propos du blocage de sites",
  addBar: {
    placeholder:
      "Domaine ou URL à bloquer (ex. example.com ou site.com/chemin)",
    bulkTitle: "Ajouter plusieurs domaines / URL (ajout groupé)",
    blockDomain: "Bloquer le domaine",
    blockDomainDesc: "Bloquer tout le domaine (*.site.com)",
    blockUrlPath: "Bloquer le chemin",
    blockUrlPathDesc: "Bloquer le chemin uniquement (sans paramètres)"
  },
  sort: {
    name: "Nom",
    date: "Date de modif.",
    status: "Statut"
  },
  item: {
    selectAria: "Sélectionner {{domain}}",
    saveEdit: "Enregistrer la modification",
    cancelEdit: "Annuler la modification",
    disableTitle: "Désactiver le blocage pour ce domaine",
    enableTitle: "Activer le blocage pour ce domaine",
    editTitle: "Modifier le domaine",
    removeTitle: "Retirer le domaine"
  },
  empty: {
    title: "Aucun domaine bloqué",
    description: "Ajoutez un domaine ci-dessus pour commencer.",
    noMatchTitle: "Aucun domaine correspondant",
    noMatchDescription: "Aucun domaine ne correspond au filtre de statut actuel."
  },
  bulkDialog: {
    title: "Ajouter plusieurs domaines / URL",
    description: "Collez plusieurs domaines ou chemins d'URL (un par ligne)",
    label: "Liste des domaines et motifs d'URL",
    hint: "Les doublons et entrées invalides seront signalés automatiquement.",
    confirm: "Ajouter les domaines",
    confirmTitle: "Ajouter les domaines (Ctrl+Entrée)"
  },
  infoDialog: {
    title: "Fonctionnalité Blocage de sites",
    description:
      "Empêcher l'accès à des domaines spécifiques dans votre navigateur",
    useful1: "Bloquer les domaines publicitaires et de suivi",
    useful2: "Empêcher l'accès aux sites distrayants",
    useful3: "Garder un environnement de navigation concentré",
    useful4: "Bloquer les sites malveillants ou indésirables",
    step1: "Ajoutez des domaines à votre liste avec le champ ci-dessus",
    step2: "Les modifications sont appliquées automatiquement aux règles du navigateur",
    step3: "Le navigateur bloque activement les connexions vers ces domaines",
    step4: "Les requêtes entrantes et sortantes sont bloquées",
    feature1:
      "Bloque les domaines principaux et tous leurs sous-domaines (ex. example.com bloque www.example.com)",
    feature2:
      "Bloque tous les types de ressources (pages, scripts, images, etc.)",
    feature3: "Modifier, activer/désactiver ou retirer des domaines de la liste",
    feature4: "Sélection et gestion groupées de plusieurs domaines à la fois"
  },
  confirm: {
    removeTitle: "Retirer le domaine bloqué ?",
    removeDescription:
      "Voulez-vous vraiment débloquer et retirer « {{domain}} » ?",
    disableSelectedTitle: "Désactiver {{count}} domaine(s) sélectionné(s) ?",
    disableSelectedDescription:
      "Cela mettra en pause le blocage pour {{count}} domaine(s) actif(s) sélectionné(s).",
    enableSelectedTitle: "Activer {{count}} domaine(s) sélectionné(s) ?",
    enableSelectedDescription:
      "Cela réactivera le blocage pour {{count}} domaine(s) en pause sélectionné(s).",
    deleteSelectedTitle: "Retirer {{count}} domaine(s) sélectionné(s) ?",
    deleteSelectedDescription:
      "Cela retirera {{count}} domaine(s) de la liste de blocage et rétablira l'accès normal."
  },
  toasts: {
    invalidPattern: "Domaine ou motif d'URL invalide.",
    invalidDomain: "Domaine invalide.",
    invalidActiveTab: "L'onglet actif n'a pas d'URL HTTP valide.",
    extractDomainFailed: "Impossible d'extraire le domaine de l'onglet actif.",
    extractPathFailed:
      "Impossible d'extraire le chemin d'URL de l'onglet actif.",
    blockedDomain: "Domaine « {{domain}} » bloqué.",
    blockedPath: "Chemin d'URL « {{path}} » bloqué.",
    noValidDomains: "Aucun domaine valide fourni.",
    bulkAddedAll: {
      one: "{{count}} domaine bloqué.",
      other: "{{count}} domaines bloqués."
    },
    bulkAddedPartial: {
      one: "{{count}} domaine bloqué · {{skipped}}.",
      other: "{{count}} domaines bloqués · {{skipped}}."
    },
    bulkAddedNone: "Aucun domaine bloqué : {{skipped}}."
  },
  validation: {
    empty: "Le champ ne peut pas être vide.",
    invalidHost: "Domaine/hôte invalide dans le motif d'URL.",
    minSegments:
      "Le domaine doit comporter au moins deux segments (ex. example.com).",
    invalidFormat: "Le format du domaine est invalide.",
    duplicate: "Ce domaine ou motif est déjà bloqué."
  }
} as const
