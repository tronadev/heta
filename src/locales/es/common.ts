export const esCommon = {
  actions: {
    add: "Añadir",
    addMultiple: "Añadir varios",
    apply: "Aplicar",
    back: "Atrás",
    cancel: "Cancelar",
    clear: "Limpiar",
    clearAll: "Limpiar todo",
    close: "Cerrar",
    confirm: "Confirmar",
    continue: "Continuar",
    copy: "Copiar",
    copyAll: "Copiar todo",
    copied: "¡Copiado!",
    copiedUrl: "URL copiada",
    create: "Crear",
    delete: "Eliminar",
    deleteSelected: "Eliminar selección",
    deleteSelectedConfirm: "Eliminar selección",
    disableSelected: "Desactivar selección",
    disableSelectedConfirm: "Desactivar selección",
    download: "Descargar",
    edit: "Editar",
    enableSelected: "Activar selección",
    enableSelectedConfirm: "Activar selección",
    export: "Exportar",
    import: "Importar",
    load: "Cargar",
    moreOptions: "Más opciones",
    open: "Abrir",
    refresh: "Actualizar",
    remove: "Quitar",
    reset: "Restablecer",
    resetFilter: "Restablecer filtro",
    save: "Guardar",
    saveChanges: "Guardar cambios",
    selectAll: "Seleccionar todo",
    show: "Mostrar",
    unpin: "Desfijar"
  },
  states: {
    adding: "Añadiendo...",
    creating: "Creando...",
    loading: "Cargando...",
    opening: "Abriendo...",
    saving: "Guardando...",
    modifiedAt: "Modificado: {{date}}",
    none: "(ninguno)"
  },
  bulk: {
    actions: "Acciones en lote",
    actionsCount: "Acciones en lote ({{count}})",
    selectAll: "Seleccionar todo",
    clearSelection: "Limpiar selección",
    invertSelection: "Invertir selección",
    duplicates: {
      one: "{{count}} duplicado",
      other: "{{count}} duplicados"
    },
    invalid: "{{count}} no válidos",
    addedAll: "{{action}} ({{count}} {{entity}}).",
    addedPartial: "{{action}} ({{count}}) · {{skipped}}.",
    addedNone: "No se añadieron {{entity}}: {{skipped}}."
  },
  sortFilter: {
    label: "Ordenar y filtrar",
    sortBy: "Ordenar por",
    status: "Estado",
    reset: "Restablecer",
    asc: "Asc.",
    desc: "Desc.",
    all: "Todos",
    active: "Activos",
    disabled: "Desactivados",
    paused: "En pausa",
    oldest: "Más antiguo",
    newest: "Más reciente",
    aToZ: "A–Z",
    zToA: "Z–A"
  },
  modal: {
    close: "Cerrar",
    closeWithKey: "Cerrar (`)",
    closeWithKeys: "Cerrar (` o Esc)"
  },
  dialog: {
    usefulFor: "Es útil para:",
    howToUse: "Cómo usar:",
    features: "Funciones:",
    keyFeatures: "Funciones clave:"
  },
  counts: {
    selected: "{{count}} seleccionados",
    active: "{{count}} activos",
    total: "{{count}} en total"
  },
  preview: {
    noItems: "No hay elementos para mostrar."
  }
} as const
