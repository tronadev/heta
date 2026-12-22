export const frInstances = {
  title: "Gestionnaire de sessions",
  aboutTitle: "À propos des sessions",
  capsule: {
    instances: {
      one: "{{count}} session",
      other: "{{count}} sessions"
    },
    tabs: {
      one: "{{count}} onglet",
      other: "{{count}} onglets"
    },
    groups: {
      one: "{{count}} groupe",
      other: "{{count}} groupes"
    },
    clickToView: "Cliquer pour voir",
    empty: "Aucun onglet enregistré dans cette session.",
    untitledGroup: "Groupe sans titre",
    more: "... et {{count}} de plus"
  },
  card: {
    linkedTitle: "Liée au menu contextuel du navigateur",
    recentlySavedTitle: "Enregistrée le plus récemment",
    recentlyOpenedTitle: "Ouverte le plus récemment",
    addTabTitle: "Ajouter l'onglet actif (garder ouvert)",
    pushTabTitle: "Déplacer l'onglet actif (ajouter et fermer l'onglet)",
    popTabTitle:
      "Extraire l'onglet (ouvrir le premier onglet et le retirer de la session)",
    saveTabsTitle:
      "Enregistrer tous les onglets et groupes de la fenêtre actuelle dans cette session",
    openTabsTitle: "Ouvrir les onglets de cette session",
    openInBatch: "Ouvrir en lot",
    linkMenu: "Lier au menu contextuel",
    unlinkMenu: "Délier du menu",
    empty: "Vide"
  },
  empty: {
    title: "Aucune session enregistrée",
    descriptionPrefix: "Cliquez sur ",
    descriptionHighlight: "+ Créer",
    descriptionSuffix: " pour sauvegarder votre espace actuel."
  },
  formDialog: {
    createTitle: "Créer une session",
    editTitle: "Modifier la session",
    createDescription:
      "Enregistrer les onglets comme instantané réutilisable",
    editDescription: "Modifier le nom, la couleur et l'icône de la session",
    nameLabel: "Nom de la session",
    namePlaceholder: "ex. Recherche, Projet pro, Lecture",
    colorLabel: "Couleur",
    iconLabel: "Icône",
    withCurrentTabs: "Créer avec les onglets et groupes actuels",
    createButton: "Créer la session",
    invalidName: "Nom de session invalide.",
    createFailed: "Échec de la création de la session.",
    updateFailed: "Échec de la mise à jour de la session."
  },
  openDialog: {
    title: "Ouvrir « {{name}} »",
    titleFallback: "Ouvrir la session",
    description: "Choisissez comment restaurer {{summary}}",
    descriptionFallback: "Choisir le mode d'ouverture",
    tabGroupsUnsupported:
      "L'API des groupes d'onglets n'est pas prise en charge dans ce navigateur.",
    flattenGroups: {
      one: "Fusionne {{count}} groupe enregistré en un seul.",
      other: "Fusionne {{count}} groupes enregistrés en un seul."
    },
    confirm: "Ouvrir les onglets",
    modes: {
      append: {
        label: "Ajouter à la fenêtre",
        description:
          "Ajoute les onglets enregistrés à la fenêtre actuelle (garde les groupes)."
      },
      replace: {
        label: "Tout remplacer",
        description:
          "Remplace les onglets non épinglés de la fenêtre actuelle (garde les épinglés)."
      },
      group: {
        label: "Nouveau groupe",
        description:
          "Ouvre tous les onglets dans un nouveau groupe nommé d'après la session."
      },
      newWindow: {
        label: "Nouvelle fenêtre",
        description:
          "Ouvre les onglets dans une nouvelle fenêtre (garde les groupes enregistrés)."
      }
    }
  },
  selectDialog: {
    title: "Ajouter à une session existante",
    description: "Choisissez une session pour ajouter {{count}} URL",
    noInstances: "Aucune session trouvée. Créez d'abord une nouvelle session.",
    tabCount: "{{count}} onglet(s)"
  },
  preview: {
    title: "Session : {{name}}",
    titleFallback: "Onglets",
    description: "Onglets enregistrés dans « {{name}} »",
    instanceFallback: "Session",
    countLabel: "onglets"
  },
  infoDialog: {
    title: "Fonctionnalité Sessions",
    description: "Créer, sauvegarder et restaurer plusieurs espaces d'onglets",
    useful1: "Organiser différents projets, sujets ou flux de travail",
    useful2: "Basculer rapidement entre plusieurs ensembles d'onglets",
    useful3: "Sauvegarder et restaurer des configurations d'onglets précises",
    useful4: "Gérer efficacement plusieurs sessions de navigation",
    step1: "Cliquez sur + Créer pour créer une nouvelle session",
    step2:
      "Utilisez Enregistrer pour sauvegarder les onglets et groupes actuels",
    step3:
      "Utilisez Ouvrir pour restaurer via Ajouter, Tout remplacer, Nouveau groupe (fusionne les groupes) ou Nouvelle fenêtre",
    step4: "Supprimez ou gérez vos sessions à tout moment",
    feature1:
      "Conserve les titres, couleurs et états repliés des groupes d'onglets",
    feature2: "Étiquettes colorées et icônes personnalisées",
    feature3: "Aperçu du nombre d'onglets et de groupes pour chaque session",
    feature4: "Badges pour les sessions enregistrées et ouvertes récemment",
    feature5: "Mémorise automatiquement le dernier mode d'ouverture utilisé"
  },
  confirm: {
    overwriteTitle: "Écraser « {{name}} » ?",
    overwriteDescription:
      "Cela remplacera les {{count}} onglet(s) enregistré(s) dans « {{name}} » par les onglets et groupes de la fenêtre actuelle.",
    overwriteConfirm: "Enregistrer et écraser",
    deleteTitle: "Supprimer la session « {{name}} » ?",
    deleteDescription:
      "Cela supprimera définitivement cette session et ses {{count}} onglet(s) enregistré(s).",
    deleteWarning:
      "Les {{count}} onglets enregistrés dans cette session seront définitivement supprimés.",
    deleteConfirm: "Supprimer la session",
    openInBatchTitle: "Ouvrir dans Liens en lot ?",
    openInBatchDescription:
      "Charger les {{count}} URL de « {{name}} » dans Liens en lot et basculer vers l'onglet Lot ?",
    openInBatchConfirm: "Ouvrir en lot",
    emptyTitle: "Vider la session « {{name}} » ?",
    emptyDescription:
      "Cela effacera les {{count}} onglet(s) enregistré(s) de cette session. La session ne sera pas supprimée.",
    emptyConfirm: "Vider la session"
  },
  toasts: {
    noSavedTabs: "La session « {{name}} » n'a aucun onglet enregistré.",
    noTabsForBatch: "« {{name}} » n'a aucun onglet à ouvrir en lot.",
    alreadyEmpty: "« {{name}} » est déjà vide.",
    updateFailed: "Échec de la mise à jour de la session."
  },
  validation: {
    nameRequired: "Le nom de la session est requis.",
    nameMinLength: "Le nom de la session doit contenir au moins 2 caractères."
  },
  messages: {
    created: "Session « {{name}} » créée.",
    createFailed: "Échec de la création de la session.",
    noTabsToSave: "Aucun onglet à enregistrer.",
    notFound: "Session introuvable.",
    saveFailed: "Échec de l'enregistrement de la session.",
    savedTabs: "{{count}} onglet(s) enregistré(s).",
    savedTabsWithGroups:
      "{{count}} onglet(s) enregistré(s) ({{groupCount}} groupe(s)).",
    noTabs: "Cette session n'a aucun onglet.",
    openFailed: "Échec de l'ouverture des onglets.",
    openedAppend: "{{count}} onglet(s) ajouté(s).",
    openedReplace: "Espace remplacé par {{count}} onglet(s).",
    openedGroup: "{{count}} onglet(s) ouvert(s) dans un nouveau groupe.",
    openedNewWindow:
      "{{count}} onglet(s) ouvert(s) dans une nouvelle fenêtre.",
    noValidActiveTab: "Aucun onglet web actif valide.",
    updateFailed: "Échec de la mise à jour de la session.",
    pushedTab: "Onglet déplacé dans « {{name}} ».",
    addedTab: "Onglet ajouté à « {{name}} ».",
    noValidUrls: "Aucune URL valide à ajouter.",
    addedUrls: "{{count}} URL ajoutée(s) à « {{name}} ».",
    noTabsToPop: "La session n'a aucun onglet à extraire.",
    poppedTab: "Onglet « {{title}} » extrait.",
    emptyFailed: "Échec du vidage de la session.",
    emptiedTabs: "Tous les onglets de « {{name}} » ont été vidés.",
    deleteFailed: "Échec de la suppression de la session.",
    deleted: "Session « {{name}} » supprimée.",
    unlinkedMenu: "« {{name}} » déliée du menu contextuel.",
    unlinkedMenuGeneric: "Session déliée du menu contextuel.",
    linkedMenu: "« {{name}} » liée au menu contextuel du navigateur !",
    linkedMenuGeneric: "Session liée au menu contextuel du navigateur !"
  }
} as const
