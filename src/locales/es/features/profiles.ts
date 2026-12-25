export const esProfiles = {
  title: "Gestor de perfiles",
  aboutTitle: "Acerca de Perfiles",
  header: {
    exportAllAria: "Exportar todos los perfiles a JSON",
    exportEmptyTitle: "No hay perfiles para exportar",
    importTitle: "Importar perfiles desde JSON"
  },
  capsule: {
    profiles: {
      one: "{{count}} perfil",
      other: "{{count}} perfiles"
    }
  },
  card: {
    scopeCount: {
      one: "{{count}} ámbito",
      other: "{{count}} ámbitos"
    },
    includedScopesTitle: "Ámbitos incluidos:\n{{items}}",
    noScopesTitle: "Sin ámbitos incluidos",
    saveAria: "Guardar estado actual en {{name}}",
    saveTitle: "Guardar el espacio actual en este perfil",
    reapplyAria: "Reaplicar perfil activo {{name}}",
    loadAria: "Cargar perfil {{name}}",
    reapplyTitle: "Perfil activo (clic para reaplicar)",
    loadTitle: "Cargar / Activar este perfil",
    moreOptionsAria: "Más opciones para {{name}}"
  },
  scopes: {
    batchUrl: {
      label: "Enlaces por lote",
      description: "Enlaces por lote",
      summaryUrls: "Enlaces por lote ({{count}} URL)",
      summaryPattern: "Enlaces por lote (patrón)"
    },
    extractor: {
      label: "Extractor de URL",
      description: "Extractor de URL"
    },
    blockSite: {
      label: "Bloquear sitio",
      description: "Bloquear sitio"
    },
    redirect: {
      label: "Reglas de redirección",
      description: "Reglas de redirección"
    },
    instances: {
      label: "Sesiones",
      description: "Sesiones (espacios y pestañas guardados)"
    },
    summaryCount: "{{label}} ({{count}})",
    summaryEmpty: "{{label}} (vacío — limpia el actual)"
  },
  empty: {
    title: "No hay perfiles disponibles",
    descriptionPrefix: "Haz clic en ",
    createHighlight: "+ Crear",
    orText: " o ",
    importHighlight: "Importar",
    descriptionSuffix: " para empezar."
  },
  formDialog: {
    createTitle: "Crear nuevo perfil",
    editTitle: "Editar perfil",
    createDescription:
      "Guarda la configuración de la extensión con ámbitos selectivos",
    editDescription: "Actualiza los detalles y ámbitos incluidos del perfil",
    nameLabel: "Nombre del perfil",
    namePlaceholder: "p. ej. Trabajo, Desarrollo, Compras",
    descriptionLabel: "Descripción",
    optionalLabel: "(opcional)",
    descriptionPlaceholder: "Notas o detalles sobre este perfil...",
    includedScopesLabel: "Ámbitos incluidos",
    editScopesHint:
      "Los ámbitos desmarcados se quitarán; los recién marcados capturarán tu espacio actual; los que no cambien conservarán su captura guardada.",
    createButton: "Crear perfil",
    invalidName: "Nombre de perfil no válido.",
    selectAtLeastOneScope:
      "Selecciona al menos un ámbito para incluir en este perfil.",
    createFailed: "Error al crear el perfil.",
    updateFailed: "Error al actualizar el perfil."
  },
  infoDialog: {
    title: "Función Gestor de perfiles",
    description:
      "Guarda, carga y alterna entre configuraciones personalizadas de la extensión",
    useful1: "Guardar estados actuales de la extensión como perfiles reutilizables",
    useful2:
      "Alternar entre configuraciones para trabajo, estudio o investigación",
    useful3:
      "Hacer copias de seguridad y restaurar datos mediante exportación/importación JSON",
    useful4:
      "Personalizar qué ámbitos (Lote, Exportar, Bloquear, Redirigir, Sesiones) guardar",
    step1: "Haz clic en + Crear para crear un nuevo perfil con ámbitos selectivos",
    step2:
      "Haz clic en Guardar en cualquier perfil para actualizar su captura con tu espacio actual",
    step3:
      "Haz clic en Cargar para aplicar solo los ámbitos incluidos sin sobrescribir los demás",
    step4:
      "Usa el menú de opciones (...) para editar detalles/ámbitos, exportar o eliminar",
    feature1:
      "Selección granular de ámbitos: Lote, Exportar, Bloquear, Redirigir, Sesiones",
    feature2: "Importa y exporta perfiles como archivos JSON estándar",
    feature3: "Indicador visual del perfil activo con sincronización rápida",
    feature4: "Registro automático de fecha y hora para cada modificación"
  },
  confirm: {
    saveTitle: "¿Actualizar perfil \"{{name}}\"?",
    saveDescription:
      "¿Sobrescribir la captura guardada para: {{scopes}} con el estado actual de tu espacio?",
    saveConfirm: "Guardar captura",
    loadTitle: "¿Cargar perfil \"{{name}}\"?",
    loadDescription:
      "Esto reemplazará los siguientes ámbito(s) en tu espacio actual: {{scopes}}. Los ámbitos no seleccionados se conservarán intactos.",
    loadConfirm: "Cargar perfil",
    deleteTitle: "¿Eliminar perfil \"{{name}}\"?",
    deleteDescription:
      "¿Seguro que quieres eliminar el perfil \"{{name}}\"? Esta acción no se puede deshacer.",
    deleteConfirm: "Eliminar perfil"
  },
  toasts: {
    imported: "Se importaron {{count}} perfil(es).",
    invalidJson: "Archivo JSON de perfil no válido.",
    noProfilesToExport: "No hay perfiles para exportar."
  },
  validation: {
    nameRequired: "El nombre del perfil es obligatorio.",
    nameMinLength: "El nombre del perfil debe tener al menos 2 caracteres.",
    nameDuplicate: "Ya existe un perfil con ese nombre."
  },
  messages: {
    createdAndActivated: "Se creó y activó \"{{name}}\".",
    notFound: "Perfil no encontrado.",
    updated: "Perfil \"{{name}}\" actualizado.",
    snapshotSaveFailed: "Error al actualizar la captura del perfil.",
    snapshotSaved: "Espacio actual guardado en \"{{name}}\".",
    applyStateFailed: "Error al aplicar el estado del perfil.",
    restoreInstancesFailed: "Error al restaurar las sesiones del perfil.",
    activated: "Perfil \"{{name}}\" activado.",
    activateFailed: "Error al activar el perfil.",
    deleteFailed: "Error al eliminar el perfil.",
    deleted: "Perfil \"{{name}}\" eliminado.",
    noValidProfilesInJson:
      "No se encontraron perfiles válidos en el archivo JSON.",
    importSaveFailed: "Error al guardar los perfiles importados."
  },
  importPage: {
    documentTitle: "Importar perfiles - Heta",
    dropzoneAria: "Subir archivo JSON",
    dropzoneHint:
      "Haz clic para seleccionar un archivo .json o arrástralo y suéltalo aquí. Compatible con exportaciones de perfiles v1 y v2."
  }
} as const
