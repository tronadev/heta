export const esExtractor = {
  title: "Exportar",
  capsule: {
    selected: "{{count}} seleccionadas",
    visible: {
      one: "{{count}} pestaña visible",
      other: "{{count}} pestañas visibles"
    }
  },
  toolbar: {
    selectAllVisible: "Seleccionar todas las visibles",
    refreshTabs: "Actualizar pestañas",
    filterPlaceholder: "Filtrar URL..."
  },
  untitled: "Sin título",
  empty: {
    title: "No se encontraron pestañas",
    noMatch: "No hay pestañas que coincidan con \"{{query}}\"",
    noTabs: "No se encontraron pestañas en la ventana actual."
  },
  footer: {
    formatLabel: "Formato:",
    editFormat: "Editar formato",
    rowCount: {
      one: "{{count}} fila",
      other: "{{count}} filas"
    }
  },
  preview: {
    title: "Vista previa de salida extraída",
    description: "Registros de pestañas formateados según la plantilla actual",
    countLabel: "filas"
  },
  formatDialog: {
    title: "Plantilla de formato de exportación",
    description:
      "Personaliza el patrón de formato para las filas de pestañas extraídas",
    templateLabel: "Plantilla de formato",
    templatePlaceholder: "<id>. <name> - <url>",
    insertParamsLabel: "Insertar parámetros",
    insertParamTitle: "Haz clic para insertar {{param}}",
    livePreviewLabel: "Vista previa en vivo (primeros 2 elementos)",
    previewPlaceholder:
      "Introduce una plantilla válida para ver la vista previa",
    saveTemplate: "Guardar plantilla",
    saveTemplateTitle: "Guardar plantilla (Ctrl+Enter)",
    invalidTemplate: "Plantilla no válida.",
    params: {
      id: "Número de índice (1, 2, 3...)",
      idp: "Índice con ceros a la izquierda (01, 02, 03...)",
      url: "URL completa de la pestaña",
      urlo: "Origen (esquema://host:puerto)",
      urlp: "Ruta de URL (origen + ruta)",
      name: "Título de la página"
    }
  },
  validation: {
    empty: "La plantilla no puede estar vacía.",
    unsupportedParams: "Parámetros no admitidos: {{params}}"
  }
} as const
