export const esInstances = {
  title: "Gestor de sesiones",
  aboutTitle: "Acerca de Sesiones",
  capsule: {
    instances: {
      one: "{{count}} sesión",
      other: "{{count}} sesiones"
    },
    tabs: {
      one: "{{count}} pestaña",
      other: "{{count}} pestañas"
    },
    groups: {
      one: "{{count}} grupo",
      other: "{{count}} grupos"
    },
    clickToView: "Clic para ver",
    empty: "No hay pestañas guardadas en esta sesión.",
    untitledGroup: "Grupo sin título",
    more: "... y {{count}} más"
  },
  card: {
    linkedTitle: "Vinculada al menú contextual del navegador",
    recentlySavedTitle: "Guardada más recientemente",
    recentlyOpenedTitle: "Abierta más recientemente",
    addTabTitle: "Añadir pestaña activa (mantener abierta)",
    pushTabTitle: "Enviar pestaña activa (añadir y cerrar pestaña)",
    popTabTitle: "Sacar pestaña (abrir la superior y quitar de la sesión)",
    saveTabsTitle:
      "Guardar todas las pestañas y grupos de la ventana actual en esta sesión",
    openTabsTitle: "Abrir pestañas de esta sesión",
    openInBatch: "Abrir en Lote",
    linkMenu: "Vincular al menú contextual",
    unlinkMenu: "Desvincular del menú",
    empty: "Vacía"
  },
  empty: {
    title: "Aún no hay sesiones guardadas",
    descriptionPrefix: "Haz clic en ",
    descriptionHighlight: "+ Crear",
    descriptionSuffix: " para guardar una captura de tu espacio actual."
  },
  formDialog: {
    createTitle: "Crear nueva sesión",
    editTitle: "Editar sesión",
    createDescription:
      "Guarda las pestañas del espacio como una captura reutilizable",
    editDescription: "Actualiza el nombre, el color y el icono de la sesión",
    nameLabel: "Nombre de la sesión",
    namePlaceholder: "p. ej. Investigación, Proyecto laboral, Lectura diaria",
    colorLabel: "Etiqueta de color",
    iconLabel: "Icono",
    withCurrentTabs: "Crear con las pestañas y grupos abiertos actuales",
    createButton: "Crear sesión",
    invalidName: "Nombre de sesión no válido.",
    createFailed: "Error al crear la sesión.",
    updateFailed: "Error al actualizar la sesión."
  },
  openDialog: {
    title: "Abrir \"{{name}}\"",
    titleFallback: "Abrir sesión",
    description: "Elige cómo restaurar {{summary}}",
    descriptionFallback: "Elige el modo de apertura",
    tabGroupsUnsupported:
      "La API de grupos de pestañas no es compatible con esta versión del navegador.",
    flattenGroups: {
      one: "Agrupa {{count}} grupo guardado en uno solo.",
      other: "Agrupa {{count}} grupos guardados en uno solo."
    },
    confirm: "Abrir pestañas",
    modes: {
      append: {
        label: "Añadir aquí",
        description:
          "Añade las pestañas guardadas a la ventana actual (mantiene grupos)."
      },
      replace: {
        label: "Reemplazar todo",
        description:
          "Reemplaza las pestañas no fijadas de la ventana actual (mantiene fijadas)."
      },
      group: {
        label: "Nuevo grupo de pestañas",
        description:
          "Abre todas las pestañas en un nuevo grupo con el nombre de la sesión."
      },
      newWindow: {
        label: "Nueva ventana",
        description:
          "Abre las pestañas en una ventana nueva (mantiene los grupos guardados)."
      }
    }
  },
  selectDialog: {
    title: "Añadir a una sesión existente",
    description: "Selecciona una sesión para añadir {{count}} URL",
    noInstances: "No se encontraron sesiones. Crea una nueva primero.",
    tabCount: "{{count}} pestaña(s)"
  },
  preview: {
    title: "Sesión: {{name}}",
    titleFallback: "Pestañas",
    description: "Pestañas guardadas en \"{{name}}\"",
    instanceFallback: "Sesión",
    countLabel: "pestañas"
  },
  infoDialog: {
    title: "Función Gestor de sesiones",
    description: "Crea, guarda y restaura múltiples espacios de pestañas",
    useful1: "Organizar distintos proyectos, temas o flujos de trabajo",
    useful2: "Cambiar rápidamente entre distintos conjuntos de pestañas",
    useful3: "Guardar y restaurar configuraciones específicas de pestañas",
    useful4: "Gestionar varias sesiones del navegador con eficiencia",
    step1: "Haz clic en + Crear para crear una nueva sesión de pestañas",
    step2:
      "Usa Guardar para capturar las pestañas abiertas y sus grupos en una sesión",
    step3:
      "Usa Abrir para restaurar con Añadir aquí, Reemplazar todo, Nuevo grupo de pestañas o Nueva ventana",
    step4: "Elimina o gestiona tus sesiones en cualquier momento",
    feature1:
      "Conserva títulos, colores y estado contraído de los grupos de pestañas",
    feature2:
      "Etiquetas de color e iconos personalizados para identificarlas fácilmente",
    feature3: "Vista previa del recuento de pestañas y grupos por sesión",
    feature4:
      "Insignias para las sesiones guardadas y abiertas más recientemente",
    feature5: "Recuerda automáticamente tu último modo de apertura"
  },
  confirm: {
    overwriteTitle: "¿Sobrescribir \"{{name}}\"?",
    overwriteDescription:
      "Esto reemplazará las {{count}} pestaña(s) guardada(s) en \"{{name}}\" por las pestañas y grupos de la ventana actual.",
    overwriteConfirm: "Guardar y sobrescribir",
    deleteTitle: "¿Eliminar la sesión \"{{name}}\"?",
    deleteDescription:
      "Esto eliminará permanentemente esta sesión y sus {{count}} pestaña(s) guardada(s).",
    deleteWarning:
      "Se eliminarán permanentemente las {{count}} pestañas guardadas en esta sesión.",
    deleteConfirm: "Eliminar sesión",
    openInBatchTitle: "¿Abrir en Enlaces por lote?",
    openInBatchDescription:
      "¿Cargar las {{count}} URL de \"{{name}}\" en Enlaces por lote y cambiar a la pestaña Lote?",
    openInBatchConfirm: "Abrir en Lote",
    emptyTitle: "¿Vaciar pestañas de \"{{name}}\"?",
    emptyDescription:
      "Esto borrará las {{count}} pestaña(s) guardada(s) de esta sesión. La sesión no se eliminará.",
    emptyConfirm: "Vaciar sesión"
  },
  toasts: {
    noSavedTabs: "La sesión \"{{name}}\" no tiene pestañas guardadas.",
    noTabsForBatch: "\"{{name}}\" no tiene pestañas para abrir en Lote.",
    alreadyEmpty: "\"{{name}}\" ya está vacía.",
    updateFailed: "Error al actualizar la sesión."
  },
  validation: {
    nameRequired: "El nombre de la sesión es obligatorio.",
    nameMinLength: "El nombre de la sesión debe tener al menos 2 caracteres."
  },
  messages: {
    created: "Sesión \"{{name}}\" creada.",
    createFailed: "Error al crear la sesión.",
    noTabsToSave: "No hay pestañas disponibles para guardar.",
    notFound: "Sesión no encontrada.",
    saveFailed: "Error al guardar la sesión.",
    savedTabs: "Se guardaron {{count}} pestaña(s).",
    savedTabsWithGroups:
      "Se guardaron {{count}} pestaña(s) ({{groupCount}} grupo(s)).",
    noTabs: "Esta sesión no tiene pestañas.",
    openFailed: "Error al abrir las pestañas.",
    openedAppend: "Se añadieron {{count}} pestaña(s).",
    openedReplace: "Espacio reemplazado con {{count}} pestaña(s).",
    openedGroup: "Se abrieron {{count}} pestaña(s) en un nuevo grupo.",
    openedNewWindow: "Se abrieron {{count}} pestaña(s) en una ventana nueva.",
    noValidActiveTab: "No hay ninguna pestaña web válida activa.",
    updateFailed: "Error al actualizar la sesión.",
    pushedTab: "Pestaña enviada a \"{{name}}\".",
    addedTab: "Pestaña añadida a \"{{name}}\".",
    noValidUrls: "No hay URL válidas para añadir.",
    addedUrls: "Se añadieron {{count}} URL a \"{{name}}\".",
    noTabsToPop: "La sesión no tiene pestañas para sacar.",
    poppedTab: "Pestaña sacada: \"{{title}}\".",
    emptyFailed: "Error al vaciar la sesión.",
    emptiedTabs: "Se vaciaron todas las pestañas de \"{{name}}\".",
    deleteFailed: "Error al eliminar la sesión.",
    deleted: "Sesión \"{{name}}\" eliminada.",
    unlinkedMenu: "Se desvinculó \"{{name}}\" del menú contextual.",
    unlinkedMenuGeneric: "Se desvinculó la sesión del menú contextual.",
    linkedMenu: "\"{{name}}\" vinculada al menú contextual del navegador.",
    linkedMenuGeneric: "Sesión vinculada al menú contextual del navegador."
  }
} as const
