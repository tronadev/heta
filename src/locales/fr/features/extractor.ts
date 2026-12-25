export const frExtractor = {
  title: "Export",
  capsule: {
    selected: "{{count}} sélectionné(s)",
    visible: {
      one: "{{count}} onglet visible",
      other: "{{count}} onglets visibles"
    }
  },
  toolbar: {
    selectAllVisible: "Tout sélectionner (visibles)",
    refreshTabs: "Actualiser les onglets",
    filterPlaceholder: "Filtrer les URL..."
  },
  untitled: "Sans titre",
  empty: {
    title: "Aucun onglet trouvé",
    noMatch: "Aucun onglet ne correspond à « {{query}} »",
    noTabs: "Aucun onglet trouvé dans la fenêtre actuelle."
  },
  footer: {
    formatLabel: "Format :",
    editFormat: "Modifier le format",
    rowCount: {
      one: "{{count}} ligne",
      other: "{{count}} lignes"
    }
  },
  preview: {
    title: "Aperçu du résultat extrait",
    description: "Onglets formatés selon le modèle actuel",
    countLabel: "lignes"
  },
  formatDialog: {
    title: "Modèle de format d'export",
    description: "Personnalisez le modèle de format pour les lignes extraites",
    templateLabel: "Modèle de format",
    templatePlaceholder: "<id>. <name> - <url>",
    insertParamsLabel: "Insérer des paramètres",
    insertParamTitle: "Cliquer pour insérer {{param}}",
    livePreviewLabel: "Aperçu en direct (2 premiers éléments)",
    previewPlaceholder: "Saisissez un modèle valide pour voir l'aperçu",
    saveTemplate: "Enregistrer le modèle",
    saveTemplateTitle: "Enregistrer le modèle (Ctrl+Entrée)",
    invalidTemplate: "Modèle invalide.",
    params: {
      id: "Numéro d'index (1, 2, 3...)",
      idp: "Index avec zéro (01, 02, 03...)",
      url: "URL complète de l'onglet",
      urlo: "Origine (protocole://hôte:port)",
      urlp: "Chemin d'URL (origine + chemin)",
      name: "Titre de la page"
    }
  },
  validation: {
    empty: "Le modèle ne peut pas être vide.",
    unsupportedParams: "Paramètres non pris en charge : {{params}}"
  }
} as const
