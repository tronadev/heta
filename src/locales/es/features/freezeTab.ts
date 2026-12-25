export const esFreezeTab = {
  title: "Protección de pestaña activa",
  toolbar: {
    infoAria: "Explicación de modos y ayuda",
    infoTitle: "Explicación de modos y ayuda",
    openAria: "Abrir en pestaña protegida",
    openTitle: "Abrir en pestaña protegida",
    refreshAria: "Actualizar estado de la pestaña",
    refreshTitle: "Actualizar estado de la pestaña"
  },
  hostAccess: {
    warning:
      "Se requiere acceso a sitios web para las reglas de Congelar y Antirredirección.",
    grantButton: "Conceder acceso",
    granted: "Acceso a sitios web concedido.",
    required: "Se requiere acceso a sitios web para proteger la pestaña."
  },
  noHttpTab:
    "Enfoca una página web activa (http/https) para activar la protección de congelación.",
  modes: {
    freeze: {
      label: "Modo Congelar",
      shortLabel: "Congelar",
      description:
        "Bloqueo estricto: bloquea enlaces, formularios y redirecciones",
      activeStatusLabel: "Activo: congelación total de navegación",
      openButtonLabel: "Abrir con Congelar",
      openDescription:
        "Bloquea la pestaña al instante. Impide navegaciones y redirecciones."
    },
    "anti-redirect": {
      label: "Antirredirección",
      shortLabel: "Antirredirección",
      description:
        "Bloqueo inteligente: bloquea redirecciones automáticas, permite clics",
      activeStatusLabel: "Activo: protección antirredirección",
      openButtonLabel: "Abrir con Antirredirección",
      openDescription:
        "Bloquea redirecciones automáticas y permite clics interactivos."
    }
  },
  unlockTab: "Desbloquear",
  unlockAll: "Desbloquear todo",
  list: {
    title: "Pestañas protegidas",
    loading: "Cargando pestañas protegidas...",
    emptyTitle: "No hay pestañas bloqueadas",
    emptyDescription:
      "Enfoca cualquier pestaña del navegador y selecciona Congelar o Antirredirección para protegerla de navegaciones no deseadas.",
    editAria: "Editar URL de {{target}}",
    editTitle: "Editar URL bloqueada",
    switchAria: "Cambiar a {{target}}",
    switchTitle: "Cambiar a esta pestaña",
    unlockAria: "Desbloquear {{target}}",
    unlockTitle: "Desbloquear pestaña"
  },
  openDialog: {
    title: "Abrir en pestaña protegida",
    description: "Abre una nueva URL con modo de protección instantáneo",
    targetUrlLabel: "URL de destino:",
    urlPlaceholder: "p. ej. https://example.com",
    urlHint:
      "Introduce cualquier dominio o URL completa. Si omites el protocolo, se añadirá https:// automáticamente.",
    selectModeLabel: "Selecciona el modo de protección:",
    invalidUrl: "Introduce una URL http/https válida.",
    openFailed: "No se pudo abrir la pestaña protegida.",
    launchFailed: "Error al iniciar la pestaña protegida."
  },
  editDialog: {
    title: "Editar URL protegida",
    descriptionWithTitle: "Actualiza la URL bloqueada de \"{{title}}\"",
    descriptionFallback:
      "Actualiza la URL bloqueada de esta pestaña protegida",
    lockedUrlLabel: "URL bloqueada:",
    urlPlaceholder: "p. ej. https://example.com",
    urlHint: "Si omites el protocolo, se añadirá https:// automáticamente.",
    navigateCheckbox: "Navegar la pestaña a la nueva URL",
    saveUrl: "Guardar URL",
    invalidUrl: "Introduce una URL http/https válida.",
    updateFailed: "Error al actualizar la URL bloqueada."
  },
  infoDialog: {
    title: "Congelar pestaña y modos de protección",
    description:
      "Bloquea pestañas para evitar redirecciones no deseadas o conservar su estado exacto",
    freezeTitle: "Modo Congelar [Insignia: F]",
    freezeIntro:
      "Bloquea estrictamente la pestaña en la URL actual mediante reglas Declarative Net Request del navegador.",
    freezePoint1:
      "Bloquea navegaciones de nivel superior, incluidas redirecciones del mismo dominio y HTTP 302.",
    freezePoint2:
      "Bloquea enlaces de navegación (a[href], area[href]), envíos de formularios y etiquetas meta refresh.",
    freezePoint3:
      "Los controles internos de la página, como botones de vídeo, listas desplegables y casillas, siguen funcionando.",
    antiTitle: "Modo Antirredirección [Insignia: A]",
    antiIntro:
      "Modo inteligente que distingue la navegación del usuario de las redirecciones automáticas.",
    antiPoint1:
      "Bloquea redirecciones automáticas (cambios JS de location, clics sintéticos, meta refresh y temporizadores en segundo plano).",
    antiPoint2:
      "Permite clics de usuario en enlaces, envíos de formularios, barra de direcciones, marcadores y navegación atrás/adelante.",
    antiPoint3:
      "Actualiza automáticamente la URL bloqueada de destino cuando navegas de forma activa.",
    badgeTitle: "Indicador en la barra de herramientas:",
    badgeDescription:
      "El icono de la extensión mostrará una insignia naranja F para el modo Congelar o una insignia violeta A para el modo Antirredirección al cambiar a una pestaña protegida."
  },
  confirm: {
    unlockTitle: "¿Desbloquear pestaña protegida?",
    unlockDescription: "¿Desactivar la protección para \"{{title}}\"?",
    thisTabFallback: "esta pestaña",
    unlockAllTitle: "¿Desbloquear todas las pestañas protegidas?",
    unlockAllDescription:
      "¿Desactivar la protección para las {{count}} pestaña(s) protegida(s)?"
  },
  toasts: {
    updateFailed: "Error al actualizar el estado de congelación.",
    unlockFailed: "Error al desbloquear la pestaña.",
    unlockAllFailed: "Error al desbloquear las pestañas.",
    switchFailed: "No se pudo cambiar a la pestaña."
  },
  messages: {
    applyRuleFailed:
      "No se pudo aplicar la regla de protección del navegador. Comprueba los permisos de acceso a sitios.",
    saveStateFailed: "Error al guardar el estado de protección de la pestaña.",
    openTabFailed: "No se pudo abrir una nueva pestaña del navegador.",
    applyRuleNewTabFailed:
      "No se pudo aplicar la regla de protección. Comprueba los permisos del sitio.",
    tabOpenedRuleFailed:
      "Pestaña abierta, pero no se pudo aplicar la regla de protección. Comprueba los permisos del sitio.",
    persistNewTabFailed:
      "Error al guardar el estado de protección de la nueva pestaña.",
    navigateFailed: "Error al navegar la pestaña protegida.",
    entryNotFound: "No se encontró el registro de la pestaña protegida.",
    updateRuleFailed:
      "No se pudo actualizar la regla de protección del navegador. Comprueba los permisos de acceso a sitios.",
    saveUpdatedUrlFailed:
      "Error al guardar la URL de protección actualizada.",
    unlockedTabs: "Se desbloquearon {{count}} pestaña(s).",
    noProtectedTabs: "No hay pestañas protegidas para desbloquear.",
    unlockAllFailed: "Error al desbloquear todas las pestañas protegidas.",
    updateProtectionFailed:
      "Error al actualizar la protección de la pestaña.",
    cannotFreezeNonWeb: "No se pueden congelar páginas que no sean web."
  }
} as const
