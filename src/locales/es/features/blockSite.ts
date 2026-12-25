export const esBlockSite = {
  title: "Gestor de bloqueos",
  aboutTitle: "Acerca de Bloquear sitio",
  addBar: {
    placeholder:
      "Dominio o URL a bloquear (p. ej. example.com o site.com/ruta)",
    bulkTitle: "Añadir varios dominios / URL (en lote)",
    blockDomain: "Bloquear dominio",
    blockDomainDesc: "Bloquear dominio completo (*.site.com)",
    blockUrlPath: "Bloquear ruta URL",
    blockUrlPathDesc: "Solo ruta (omitir parámetros)"
  },
  sort: {
    name: "Nombre",
    date: "Fecha de modificación",
    status: "Estado"
  },
  item: {
    selectAria: "Seleccionar {{domain}}",
    saveEdit: "Guardar edición",
    cancelEdit: "Cancelar edición",
    disableTitle: "Desactivar bloqueo para este dominio",
    enableTitle: "Activar bloqueo para este dominio",
    editTitle: "Editar dominio",
    removeTitle: "Quitar dominio"
  },
  empty: {
    title: "Aún no hay dominios bloqueados",
    description: "Añade un dominio arriba para empezar.",
    noMatchTitle: "No hay dominios coincidentes",
    noMatchDescription: "Ningún dominio coincide con el filtro de estado actual."
  },
  bulkDialog: {
    title: "Añadir varios dominios / URL",
    description: "Pega varios dominios o rutas URL (uno por línea)",
    label: "Lista de dominios y patrones URL",
    hint: "Los elementos duplicados o no válidos se informarán automáticamente.",
    confirm: "Añadir dominios",
    confirmTitle: "Añadir dominios (Ctrl+Enter)"
  },
  infoDialog: {
    title: "Función Bloquear sitio",
    description:
      "Impide el acceso a dominios específicos en todo el navegador",
    useful1: "Bloquear anuncios y dominios de seguimiento",
    useful2: "Evitar el acceso a sitios web que distraen",
    useful3: "Crear un entorno de navegación enfocado",
    useful4: "Bloquear sitios maliciosos o no deseados",
    step1: "Añade dominios a tu lista de bloqueos con el campo superior",
    step2:
      "Los cambios se aplican automáticamente a las reglas de bloqueo del navegador",
    step3: "El navegador impedirá activamente las conexiones a estos dominios",
    step4: "Se bloquean tanto las solicitudes entrantes como las salientes",
    feature1:
      "Bloquea dominios principales y todos sus subdominios (p. ej. example.com bloquea www.example.com)",
    feature2:
      "Bloquea todo tipo de recursos (páginas, scripts, imágenes, etc.)",
    feature3: "Edita, activa/desactiva o quita dominios de tu lista",
    feature4: "Selección y gestión en lote de varios dominios a la vez"
  },
  confirm: {
    removeTitle: "¿Quitar dominio bloqueado?",
    removeDescription:
      "¿Seguro que quieres desbloquear y quitar \"{{domain}}\"?",
    disableSelectedTitle: "¿Desactivar {{count}} dominio(s) seleccionado(s)?",
    disableSelectedDescription:
      "Esto pausará el bloqueo para {{count}} dominio(s) activo(s) seleccionado(s).",
    enableSelectedTitle: "¿Activar {{count}} dominio(s) seleccionado(s)?",
    enableSelectedDescription:
      "Esto reactivará el bloqueo para {{count}} dominio(s) en pausa seleccionado(s).",
    deleteSelectedTitle: "¿Quitar {{count}} dominio(s) seleccionado(s)?",
    deleteSelectedDescription:
      "Esto quitará {{count}} dominio(s) seleccionado(s) de la lista de bloqueos y restaurará el acceso normal."
  },
  toasts: {
    invalidPattern: "Dominio o patrón URL no válido.",
    invalidDomain: "Dominio no válido.",
    invalidActiveTab: "La pestaña activa no tiene una URL HTTP válida.",
    extractDomainFailed: "No se pudo extraer el dominio de la pestaña activa.",
    extractPathFailed: "No se pudo extraer la ruta URL de la pestaña activa.",
    blockedDomain: "Dominio \"{{domain}}\" bloqueado.",
    blockedPath: "Ruta URL \"{{path}}\" bloqueada.",
    noValidDomains: "No se proporcionaron dominios válidos.",
    bulkAddedAll: {
      one: "Se bloqueó {{count}} dominio.",
      other: "Se bloquearon {{count}} dominios."
    },
    bulkAddedPartial: {
      one: "Se bloqueó {{count}} dominio · {{skipped}}.",
      other: "Se bloquearon {{count}} dominios · {{skipped}}."
    },
    bulkAddedNone: "No se bloqueó ningún dominio: {{skipped}}."
  },
  validation: {
    empty: "El campo no puede estar vacío.",
    invalidHost: "Dominio/host no válido en el patrón URL.",
    minSegments:
      "El dominio debe tener al menos dos segmentos (p. ej. example.com).",
    invalidFormat: "El formato del dominio no es válido.",
    duplicate: "Este dominio o patrón ya está bloqueado."
  }
} as const
