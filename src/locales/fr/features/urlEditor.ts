export const frUrlEditor = {
  title: "Éditeur URL",
  aboutTitle: "À propos de l'éditeur URL",
  capsule: {
    params: {
      one: "{{count}} paramètre",
      other: "{{count}} paramètres"
    }
  },
  header: {
    clean: "Nettoyer",
    cleanCount: "Nettoyer ({{count}})",
    cleanTooltip: "Nettoyer l'URL — {{actions}}{{rules}}",
    unwrapAction: "Extraire {{rule}}",
    cleanPathAction: "nettoyer le chemin de suivi",
    removeParamsAction: {
      one: "retirer {{count}} paramètre de suivi",
      other: "retirer {{count}} paramètres de suivi"
    },
    reloadTitle: "Recharger l'URL de l'onglet actif",
    reloadedTitle: "URL rechargée"
  },
  form: {
    currentUrl: "URL actuelle",
    currentUrlPlaceholder: "https://example.com/path?query=1#section",
    scheme: "Protocole",
    schemePlaceholder: "https",
    host: "Hôte",
    hostPlaceholder: "example.com",
    port: "Port",
    portPlaceholder: "443",
    path: "Chemin",
    pathPlaceholder: "/chemin/vers/ressource",
    fragment: "Ancre",
    fragmentPlaceholder: "nom-section"
  },
  queryParams: {
    title: "Paramètres de requête",
    clearAll: "Tout effacer",
    clearAllTitle: "Effacer tous les paramètres de requête",
    addParameter: "Ajouter un paramètre",
    keyPlaceholder: "Clé",
    valuePlaceholder: "Valeur",
    keyAria: "Clé du paramètre {{index}}",
    valueAria: "Valeur du paramètre {{index}}",
    removeAria: "Retirer le paramètre {{name}}",
    removeTitle: "Retirer le paramètre",
    empty: "Aucun paramètre. Cliquez sur « Ajouter un paramètre » pour en ajouter."
  },
  preview: {
    title: "Aperçu",
    unpin: "Détacher",
    pinToBottom: "Épingler en bas",
    unpinTitle: "Détacher l'aperçu du bas",
    pinTitle: "Épingler l'aperçu en bas",
    empty: "Aucun aperçu disponible"
  },
  footer: {
    copyPreview: "Copier l'aperçu",
    applyToTab: "Appliquer à l'onglet",
    applyTitle: "Appliquer à l'onglet actif (Ctrl+Entrée)"
  },
  infoDialog: {
    title: "Fonctionnalité Éditeur URL",
    description:
      "Décomposer, nettoyer les paramètres de suivi, modifier et reconstruire une URL",
    useful1: "Protocole — Schéma (https, http)",
    useful2: "Hôte — Nom de domaine ou adresse IP (example.com)",
    useful3: "Port — Numéro de port facultatif (ex. 443, 8080)",
    useful4: "Chemin — Chemin de la ressource (ex. /app/dashboard)",
    useful5: "Paramètres de requête — Paires clé/valeur modifiables",
    useful6: "Ancre — Fragment après le #",
    step1:
      "Saisissez ou collez une URL complète ou modifiez chaque composant ci-dessous",
    step2:
      "Si des traqueurs ou redirections sont détectés, cliquez sur Nettoyer pour les retirer",
    step3: "Ajoutez, retirez ou modifiez les paramètres de requête (Clé & Valeur)",
    step4:
      "Appuyez sur Ctrl + Entrée (ou Cmd + Entrée) pour appliquer à l'onglet actif",
    step5: "Utilisez Copier l'aperçu pour copier l'URL finale",
    feature1: "Détecte et charge automatiquement l'URL de l'onglet actif",
    feature2:
      "Analyse instantanée vers des champs éditables avec aperçu en direct",
    feature3:
      "Bouton Nettoyer pour les traqueurs globaux et sites courants (Google, YouTube, Amazon, Shopee, Facebook, X, TikTok, Reddit, etc.)",
    feature4:
      "Intégration automatique avec le verrouillage pour les onglets protégés",
    feature5:
      "Barre d'actions fixe avec copie rapide et navigation vers l'onglet"
  },
  confirm: {
    clearTitle: "Effacer tous les paramètres ?",
    clearDescription: {
      one: "Retirer {{count}} paramètre de requête ? Cette action est irréversible.",
      other:
        "Retirer les {{count}} paramètres de requête ? Cette action est irréversible."
    },
    clearConfirm: "Tout effacer"
  },
  toasts: {
    noActiveTabReload: "Aucune URL d'onglet actif à recharger.",
    cleaned: "URL nettoyée : {{details}}.",
    cleanedUnwrap: "extrait ({{rule}})",
    cleanedPath: "chemin nettoyé",
    cleanedParams: {
      one: "{{count}} paramètre de suivi retiré",
      other: "{{count}} paramètres de suivi retirés"
    },
    pinSaveFailed: "Échec de l'enregistrement de la préférence d'épinglage.",
    copyFailed: "Échec de la copie de l'URL."
  },
  validation: {
    invalidCurrentUrl:
      "Saisissez une URL complète valide avec le protocole (ex. https://example.com).",
    decomposeFailed:
      "L'URL de l'onglet actif n'a pas pu être décomposée en composants standard.",
    invalidScheme:
      "Le protocole doit commencer par une lettre et utiliser des caractères d'URL valides.",
    blockedScheme:
      "Le protocole « {{scheme}}: » est bloqué pour des raisons de sécurité.",
    hostRequired: "L'hôte est requis.",
    invalidHostChars:
      "L'hôte ne doit pas contenir d'espaces, de barres obliques ni de préfixe de protocole.",
    portNotSupported:
      "Le port n'est pas pris en charge pour les URL « {{scheme}}: ».",
    invalidPortRange: "Le port doit être un nombre entre 1 et 65535.",
    invalidSyntax: "Hôte ou syntaxe d'URL invalide.",
    enterValidUrl: "Saisissez une URL valide à appliquer."
  },
  messages: {
    invalidUrl: "Veuillez saisir une URL valide.",
    noActiveTab: "Aucun onglet actif disponible.",
    unlockBeforeNonHttp:
      "Déverrouillez cet onglet avant d'ouvrir une URL non HTTP.",
    updateFreezeFailed: "Échec de la mise à jour de l'URL protégée par verrouillage.",
    appliedAndUpdatedFreeze: "Appliqué et URL protégée par verrouillage mise à jour.",
    applyFailed: "Échec de l'application de l'URL à l'onglet actif.",
    applied: "Appliqué à l'onglet actif."
  }
} as const
