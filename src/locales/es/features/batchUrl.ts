export const esBatchUrl = {
  title: "Enlaces por lote",
  linkCount: {
    one: "({{count}} enlace)",
    other: "({{count}} enlaces)"
  },
  linkCountBare: {
    one: "{{count}} enlace",
    other: "{{count}} enlaces"
  },
  toolbar: {
    addActiveTab: "Añadir URL de la pestaña activa a la lista",
    addActiveTabLocked:
      "No se pueden añadir URL mientras la apertura por lote está en curso",
    addedActiveTab: "URL de la pestaña activa añadida",
    importPattern: "Importar desde patrón",
    clearLinks: "Limpiar enlaces"
  },
  textarea: {
    placeholder: "Pega URL aquí (una por línea) o importa desde un patrón...",
    lockedTitle:
      "Apertura por lote en curso. Restablece el progreso para editar las URL.",
    lockedBadge: "Bloqueado (en curso)"
  },
  controls: {
    sizeLabel: "Tamaño:",
    openAll: "TODO",
    openEach: "CADA",
    resetProgress: "Restablecer progreso del lote",
    settingsTitle: "Ajustes del lote",
    settingsButtonTitle: "Ajustes de apertura por lote",
    openModeLabel: "Modo de apertura:",
    modes: {
      normal: "Normal",
      antiRedirect: "Antirredirección",
      freeze: "Congelar"
    },
    modeDescriptions: {
      normal: "Apertura estándar de pestañas sin protección.",
      antiRedirect:
        "Bloquea redirecciones automáticas en segundo plano y permite clics del usuario.",
      freeze: "Congela estrictamente cada pestaña abierta en su URL de destino."
    },
    moreActionsTitle: "Más acciones para las URL actuales",
    addToInstance: "Añadir a sesión",
    createInstance: "Crear nueva sesión",
    blockDomains: "Bloquear dominios",
    blockUrlPaths: "Bloquear rutas URL",
    openedProgress:
      "Lote abierto {{batch}} de {{totalBatches}} ({{opened}}/{{total}})",
    readyProgress: "Listo ({{count}} URL en total)"
  },
  patternDialog: {
    title: "Importar desde patrón",
    step1Desc: "Configura el patrón de URL y el rango de ID",
    step2Desc: "Previsualiza y confirma la importación",
    urlPatternLabel: "Patrón de URL",
    urlPatternPlaceholder: "https://example.com/item/{id}",
    prependWwwTitle: "Anteponer https://www.",
    insertIdTitle: "Insertar marcador {id}",
    idRangeLabel: "Rango de ID",
    startIdPlaceholder: "ID inicial",
    endIdPlaceholder: "ID final",
    shiftRangeTitle: "Avanzar rango",
    previewLabel: "Vista previa de URL generadas",
    previewMore: "... (+{{count}} URL más) ...",
    continueTitle: "Continuar (Ctrl+Enter)",
    importTitle: "Importar (Ctrl+Enter)",
    importButton: "Importar {{count}} URL",
    noUrlsGenerated: "No se generaron URL.",
    generateFailed: "Error al generar las URL."
  },
  confirm: {
    clearTitle: "¿Limpiar todas las URL?",
    clearDescription: "Esto eliminará las {{count}} URL de la lista por lote.",
    clearConfirm: "Limpiar URL",
    blockDomainsTitle: "¿Bloquear dominios extraídos?",
    blockDomainsDescription:
      "Se encontraron {{count}} dominio(s) único(s) en las URL actuales. ¿Deseas añadirlos a tu lista de sitios bloqueados?",
    blockDomainsConfirm: "Bloquear dominios",
    blockPathsTitle: "¿Bloquear rutas URL extraídas?",
    blockPathsDescription:
      "Se encontraron {{count}} ruta(s) URL única(s) en las URL actuales. ¿Deseas añadirlas a tu lista de bloqueos?",
    blockPathsConfirm: "Bloquear rutas URL"
  },
  toasts: {
    allOpenedReset: "Todas las URL ya se abrieron. Restableciendo progreso.",
    invalidActiveTab: "La pestaña activa no tiene una URL HTTP válida.",
    urlAlreadyInList: "Esta URL ya está en la lista.",
    getActiveTabFailed: "No se pudo obtener la pestaña activa.",
    noValidDomains: "No se pudieron extraer dominios válidos de las URL.",
    noValidPaths: "No se pudieron extraer rutas URL válidas de las URL.",
    domainsAlreadyBlocked:
      "Todos los dominios extraídos ya están en la lista de bloqueos.",
    pathsAlreadyBlocked:
      "Todas las rutas URL extraídas ya están en la lista de bloqueos.",
    addedDomains:
      "Se añadieron {{count}} dominio(s) nuevo(s) a la lista de bloqueos.",
    addedPaths:
      "Se añadieron {{count}} ruta(s) URL nueva(s) a la lista de bloqueos.",
    addedToInstance: "URL añadidas a la sesión \"{{name}}\".",
    addToInstanceFailed: "Error al añadir URL a la sesión.",
    createdInstance:
      "Se creó la sesión \"{{name}}\" con {{count}} URL.",
    createInstanceFailed: "Error al crear la sesión."
  },
  validation: {
    patternRequired: "El patrón de URL es obligatorio.",
    missingPlaceholder: "El patrón debe contener el marcador {id}.",
    invalidNumbers: "El ID inicial y el ID final deben ser números válidos.",
    startGreaterThanEnd: "El ID inicial debe ser menor o igual al ID final.",
    rangeTooLarge: "El rango es demasiado grande (máx. 10,000 URL)."
  }
} as const
