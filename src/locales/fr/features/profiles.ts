export const frProfiles = {
  title: "Gestionnaire de profils",
  aboutTitle: "À propos des profils",
  header: {
    exportAllAria: "Exporter tous les profils en JSON",
    exportEmptyTitle: "Aucun profil à exporter",
    importTitle: "Importer des profils depuis JSON"
  },
  capsule: {
    profiles: {
      one: "{{count}} profil",
      other: "{{count}} profils"
    }
  },
  card: {
    scopeCount: {
      one: "{{count}} section",
      other: "{{count}} sections"
    },
    includedScopesTitle: "Sections incluses :\n{{items}}",
    noScopesTitle: "Aucune section incluse",
    saveAria: "Enregistrer l'état actuel dans {{name}}",
    saveTitle: "Enregistrer l'espace actuel dans ce profil",
    reapplyAria: "Réappliquer le profil actif {{name}}",
    loadAria: "Charger le profil {{name}}",
    reapplyTitle: "Profil actif (cliquer pour réappliquer)",
    loadTitle: "Charger / Activer ce profil",
    moreOptionsAria: "Plus d'options pour {{name}}"
  },
  scopes: {
    batchUrl: {
      label: "Liens en lot",
      description: "Liens en lot",
      summaryUrls: "Liens en lot ({{count}} URL)",
      summaryPattern: "Liens en lot (motif)"
    },
    extractor: {
      label: "Exportateur d'URL",
      description: "Exportateur d'URL"
    },
    blockSite: {
      label: "Blocage de sites",
      description: "Blocage de sites"
    },
    redirect: {
      label: "Règles de redirection",
      description: "Règles de redirection"
    },
    instances: {
      label: "Sessions",
      description: "Sessions (espaces et onglets enregistrés)"
    },
    summaryCount: "{{label}} ({{count}})",
    summaryEmpty: "{{label}} (vide — efface l'actuel)"
  },
  empty: {
    title: "Aucun profil disponible",
    descriptionPrefix: "Cliquez sur ",
    createHighlight: "+ Créer",
    orText: " ou ",
    importHighlight: "Importer",
    descriptionSuffix: " pour commencer."
  },
  formDialog: {
    createTitle: "Créer un profil",
    editTitle: "Modifier le profil",
    createDescription:
      "Enregistrer vos configurations d'extension avec des sections choisies",
    editDescription: "Mettre à jour les détails et les sections incluses",
    nameLabel: "Nom du profil",
    namePlaceholder: "ex. Travail, Config Dev, Shopping",
    descriptionLabel: "Description",
    optionalLabel: "(facultatif)",
    descriptionPlaceholder: "Notes ou détails sur ce profil...",
    includedScopesLabel: "Sections incluses",
    editScopesHint:
      "Les sections décochées seront retirées ; les nouvelles capturent votre espace actuel ; les autres conservent leur instantané.",
    createButton: "Créer le profil",
    invalidName: "Nom de profil invalide.",
    selectAtLeastOneScope:
      "Veuillez sélectionner au moins une section à inclure dans ce profil.",
    createFailed: "Échec de la création du profil.",
    updateFailed: "Échec de la mise à jour du profil."
  },
  infoDialog: {
    title: "Fonctionnalité Profils",
    description:
      "Enregistrer, charger et alterner entre vos configurations personnalisées",
    useful1: "Enregistrer l'état actuel en profils réutilisables",
    useful2:
      "Basculer entre différentes configurations (travail, études, recherche)",
    useful3: "Sauvegarder et restaurer les données via export/import JSON",
    useful4:
      "Choisir les sections à inclure (Lot, Export, Blocage, Redir., Sessions)",
    step1: "Cliquez sur + Créer pour créer un profil avec les sections choisies",
    step2:
      "Cliquez sur Enregistrer sur un profil pour mettre à jour son instantané",
    step3:
      "Cliquez sur Charger pour appliquer uniquement les sections incluses sans écraser les autres",
    step4:
      "Utilisez le menu (...) pour modifier, exporter ou supprimer le profil",
    feature1:
      "Sélection précise des sections : Lot, Export, Blocage, Redir., Sessions",
    feature2: "Import et export de profils au format JSON standard",
    feature3: "Indicateur visuel du profil actif avec synchronisation rapide",
    feature4: "Horodatage automatique de toutes les modifications"
  },
  confirm: {
    saveTitle: "Mettre à jour le profil « {{name}} » ?",
    saveDescription:
      "Écraser l'instantané enregistré pour : {{scopes}} avec l'état actuel de votre espace ?",
    saveConfirm: "Enregistrer l'instantané",
    loadTitle: "Charger le profil « {{name}} » ?",
    loadDescription:
      "Cela remplacera les sections suivantes dans votre espace actuel : {{scopes}}. Les sections non sélectionnées resteront intactes.",
    loadConfirm: "Charger le profil",
    deleteTitle: "Supprimer le profil « {{name}} » ?",
    deleteDescription:
      "Voulez-vous vraiment supprimer le profil « {{name}} » ? Cette action est irréversible.",
    deleteConfirm: "Supprimer le profil"
  },
  toasts: {
    imported: "{{count}} profil(s) importé(s).",
    invalidJson: "Fichier JSON de profils invalide.",
    noProfilesToExport: "Aucun profil à exporter."
  },
  validation: {
    nameRequired: "Le nom du profil est requis.",
    nameMinLength: "Le nom du profil doit contenir au moins 2 caractères.",
    nameDuplicate: "Ce nom de profil existe déjà."
  },
  messages: {
    createdAndActivated: "Profil « {{name}} » créé et activé.",
    notFound: "Profil introuvable.",
    updated: "Profil « {{name}} » mis à jour.",
    snapshotSaveFailed: "Échec de la mise à jour de l'instantané du profil.",
    snapshotSaved: "Espace actuel enregistré dans « {{name}} ».",
    applyStateFailed: "Échec de l'application de l'état du profil.",
    restoreInstancesFailed: "Échec de la restauration des sessions du profil.",
    activated: "Profil « {{name}} » activé.",
    activateFailed: "Échec de l'activation du profil.",
    deleteFailed: "Échec de la suppression du profil.",
    deleted: "Profil « {{name}} » supprimé.",
    noValidProfilesInJson: "Aucun profil valide trouvé dans le fichier JSON.",
    importSaveFailed: "Échec de l'enregistrement des profils importés."
  },
  importPage: {
    documentTitle: "Importer des profils - Heta",
    dropzoneAria: "Importer un fichier JSON",
    dropzoneHint:
      "Cliquez pour sélectionner un fichier .json ou glissez-déposez-le ici. Prend en charge les exports de profils v1 et v2."
  }
} as const
