export const esRedirect = {
  title: "Gestor de redirecciones",
  aboutTitle: "Acerca de Redirigir",
  addBar: {
    fromPlaceholder: "Patrón de origen (p. ej. *.ads.com)",
    toPlaceholder: "URL de destino (p. ej. google.com)",
    preservePathAria: "Conservar ruta y parámetros",
    preservePathOn: "Conservar ruta, parámetros y fragmento: SÍ",
    preservePathOff: "Conservar ruta, parámetros y fragmento: NO",
    bulkTitle: "Añadir varias reglas de redirección (en lote)"
  },
  sort: {
    source: "URL de origen",
    target: "URL de destino",
    date: "Fecha de modificación",
    status: "Estado"
  },
  item: {
    fromPlaceholder: "Patrón de origen",
    toPlaceholder: "URL de destino",
    selectAria: "Seleccionar {{url}}",
    keepPathBadge: "mantener ruta",
    preservePathOnAria: "Desactivar conservar ruta para {{url}}",
    preservePathOffAria: "Activar conservar ruta para {{url}}",
    preservePathOnTitle:
      "Conservar ruta, parámetros y fragmento: SÍ (clic para desactivar)",
    preservePathOffTitle:
      "Conservar ruta, parámetros y fragmento: NO (clic para activar)",
    saveEdit: "Guardar edición",
    cancelEdit: "Cancelar edición",
    disableTitle: "Desactivar esta regla de redirección",
    enableTitle: "Activar esta regla de redirección",
    editTitle: "Editar regla",
    removeTitle: "Quitar regla"
  },
  empty: {
    title: "Aún no hay reglas de redirección",
    description: "Añade un patrón de redirección arriba para empezar.",
    noMatchTitle: "No hay reglas coincidentes",
    noMatchDescription:
      "Ninguna regla de redirección coincide con el filtro de estado actual."
  },
  bulkDialog: {
    title: "Añadir varias reglas de redirección",
    description:
      "Escribe cada regla en una línea nueva (urlOrigen y urlDestino separados por espacio)",
    label: "Lista de reglas (urlOrigen urlDestino)",
    hint: "Consejo: a las URL de destino sin http:// ni https:// se les añadirá https:// automáticamente.",
    keepPath: "Mantener ruta y parámetros",
    confirm: "Añadir reglas",
    confirmTitle: "Añadir reglas (Ctrl+Enter)"
  },
  infoDialog: {
    title: "Función Gestor de redirecciones",
    description:
      "Redirige automáticamente solicitudes de un patrón de URL a otro",
    useful1: "Redirigir dominios antiguos a nuevos destinos",
    useful2: "Bloquear anuncios o rastreadores redirigiendo a páginas en blanco",
    useful3: "Crear atajos personalizados a páginas visitadas con frecuencia",
    useful4: "Redirigir URL de seguimiento a alternativas más privadas",
    step1: "Introduce el patrón de URL de origen (admite comodines con *)",
    step2:
      "Introduce la URL de destino (si omites el protocolo, se añadirá https://)",
    step3: "Haz clic en + Añadir o pulsa Enter",
    step4:
      "Los cambios se sincronizan automáticamente con las reglas de red del navegador",
    feature1: "Soporte para patrones con comodines (*.example.com o example.com)",
    feature2: "Añade varias reglas de redirección en lote",
    feature3: "Edición en línea o activación/desactivación por regla",
    feature4: "Sincronización automática inmediata con Declarative Net Request"
  },
  confirm: {
    removeTitle: "¿Quitar regla de redirección?",
    removeDescription:
      "¿Seguro que quieres quitar la regla de \"{{fromUrl}}\" a \"{{toUrl}}\"?",
    disableSelectedTitle:
      "¿Desactivar {{count}} regla(s) de redirección seleccionada(s)?",
    disableSelectedDescription:
      "Esto pausará la redirección para {{count}} regla(s) activa(s) seleccionada(s).",
    enableSelectedTitle:
      "¿Activar {{count}} regla(s) de redirección seleccionada(s)?",
    enableSelectedDescription:
      "Esto reactivará la redirección para {{count}} regla(s) en pausa seleccionada(s).",
    deleteSelectedTitle:
      "¿Quitar {{count}} regla(s) de redirección seleccionada(s)?",
    deleteSelectedDescription:
      "Esto quitará {{count}} regla(s) de redirección seleccionada(s) de tu configuración."
  },
  toasts: {
    emptySource: "La URL de origen no puede estar vacía.",
    emptyTarget: "La URL de destino no puede estar vacía.",
    invalidRule: "Regla no válida.",
    noValidRules: "No se proporcionaron reglas de redirección válidas.",
    bulkAddedAll: {
      one: "Se añadió {{count}} regla de redirección.",
      other: "Se añadieron {{count}} reglas de redirección."
    },
    bulkAddedPartial: {
      one: "Se añadió {{count}} regla · {{skipped}}.",
      other: "Se añadieron {{count}} reglas · {{skipped}}."
    },
    bulkAddedNone: "No se añadieron reglas de redirección: {{skipped}}."
  },
  validation: {
    emptySource: "La URL de origen no puede estar vacía.",
    emptyTarget: "La URL de destino no puede estar vacía.",
    minSegments:
      "El patrón de URL de origen debe contener al menos dos segmentos.",
    invalidSourceFormat: "El formato del patrón de URL de origen no es válido.",
    invalidTargetUrl: "La URL de destino no es válida.",
    duplicate: "La regla de redirección ya existe."
  }
} as const
