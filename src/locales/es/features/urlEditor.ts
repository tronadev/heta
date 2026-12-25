export const esUrlEditor = {
  title: "Editor URL",
  aboutTitle: "Acerca de Editor URL",
  capsule: {
    params: {
      one: "{{count}} parámetro de consulta",
      other: "{{count}} parámetros de consulta"
    }
  },
  header: {
    clean: "Limpiar",
    cleanCount: "Limpiar ({{count}})",
    cleanTooltip: "Limpiar URL — {{actions}}{{rules}}",
    unwrapAction: "Desenvolver {{rule}}",
    cleanPathAction: "limpiar ruta de seguimiento",
    removeParamsAction: {
      one: "quitar {{count}} parámetro de seguimiento",
      other: "quitar {{count}} parámetros de seguimiento"
    },
    reloadTitle: "Recargar URL de la pestaña activa",
    reloadedTitle: "URL recargada"
  },
  form: {
    currentUrl: "URL actual",
    currentUrlPlaceholder: "https://example.com/ruta?query=1#seccion",
    scheme: "Esquema",
    schemePlaceholder: "https",
    host: "Host",
    hostPlaceholder: "example.com",
    port: "Puerto",
    portPlaceholder: "443",
    path: "Ruta",
    pathPlaceholder: "/ruta/al/recurso",
    fragment: "Fragmento",
    fragmentPlaceholder: "nombre-seccion"
  },
  queryParams: {
    title: "Parámetros de consulta",
    clearAll: "Limpiar todo",
    clearAllTitle: "Limpiar todos los parámetros de consulta",
    addParameter: "Añadir parámetro",
    keyPlaceholder: "Clave",
    valuePlaceholder: "Valor",
    keyAria: "Clave del parámetro {{index}}",
    valueAria: "Valor del parámetro {{index}}",
    removeAria: "Quitar parámetro {{name}}",
    removeTitle: "Quitar parámetro",
    empty: "No hay parámetros de consulta. Haz clic en \"Añadir parámetro\" para agregar."
  },
  preview: {
    title: "Vista previa",
    unpin: "Desfijar",
    pinToBottom: "Fijar abajo",
    unpinTitle: "Desfijar vista previa de la parte inferior",
    pinTitle: "Fijar vista previa en la parte inferior",
    empty: "No hay vista previa disponible"
  },
  footer: {
    copyPreview: "Copiar vista previa",
    applyToTab: "Aplicar a pestaña",
    applyTitle: "Aplicar a la pestaña activa (Ctrl+Enter)"
  },
  infoDialog: {
    title: "Función Editor URL",
    description:
      "Descompone, limpia parámetros de seguimiento, edita componentes y reconstruye la URL",
    useful1: "Esquema — Protocolo (https, http)",
    useful2: "Host — Nombre de dominio o dirección IP (example.com)",
    useful3: "Puerto — Número de puerto opcional (p. ej. 443, 8080)",
    useful4: "Ruta — Ruta del recurso (p. ej. /app/dashboard)",
    useful5:
      "Parámetros de consulta — Pares clave/valor editables por filas",
    useful6: "Fragmento — Ancla después de #",
    step1:
      "Escribe o pega una URL completa en URL actual o modifica cualquier componente abajo",
    step2:
      "Cuando se detecten parámetros de seguimiento o redirecciones envolventes, haz clic en Limpiar en el encabezado para quitarlos",
    step3: "Añade, quita o edita parámetros de consulta (Clave y Valor)",
    step4:
      "Pulsa Ctrl + Enter (o Cmd + Enter) para aplicarla al instante en la pestaña activa",
    step5: "Usa Copiar vista previa para copiar la URL construida",
    feature1:
      "Detecta y carga automáticamente la URL de la pestaña activa al abrir",
    feature2:
      "Análisis instantáneo de URL actual en componentes editables con vista previa en vivo",
    feature3:
      "Botón condicional Limpiar URL para parámetros de seguimiento globales y sitios populares (Google, YouTube, Amazon, Shopee, Facebook, X, TikTok, Reddit y más)",
    feature4:
      "Integración automática con Congelar al aplicar URL en pestañas protegidas",
    feature5:
      "Barra de acciones fija con copia rápida y navegación de pestaña"
  },
  confirm: {
    clearTitle: "¿Limpiar todos los parámetros?",
    clearDescription: {
      one: "¿Quitar {{count}} parámetro de consulta? Esta acción no se puede deshacer.",
      other: "¿Quitar los {{count}} parámetros de consulta? Esta acción no se puede deshacer."
    },
    clearConfirm: "Limpiar todo"
  },
  toasts: {
    noActiveTabReload: "No hay URL de pestaña activa para recargar.",
    cleaned: "URL limpiada: {{details}}.",
    cleanedUnwrap: "desenvuelto {{rule}}",
    cleanedPath: "ruta limpiada",
    cleanedParams: {
      one: "se quitó {{count}} parámetro de seguimiento",
      other: "se quitaron {{count}} parámetros de seguimiento"
    },
    pinSaveFailed: "Error al guardar la preferencia de vista previa fijada.",
    copyFailed: "Error al copiar la URL."
  },
  validation: {
    invalidCurrentUrl:
      "Introduce una URL completa válida incluido el esquema (p. ej. https://example.com).",
    decomposeFailed:
      "No se pudo descomponer la URL de la pestaña activa en partes estándar.",
    invalidScheme:
      "El esquema debe empezar por una letra y usar caracteres de URL válidos.",
    blockedScheme:
      "El esquema \"{{scheme}}:\" está bloqueado por motivos de seguridad.",
    hostRequired: "El host es obligatorio.",
    invalidHostChars:
      "El host no debe contener espacios, barras ni un prefijo de esquema.",
    portNotSupported:
      "El puerto no es compatible con URL \"{{scheme}}:\".",
    invalidPortRange: "El puerto debe ser un número entre 1 y 65535.",
    invalidSyntax: "Sintaxis de host o URL no válida.",
    enterValidUrl: "Introduce una URL válida para aplicar."
  },
  messages: {
    invalidUrl: "Introduce una URL válida.",
    noActiveTab: "No hay ninguna pestaña activa disponible.",
    unlockBeforeNonHttp:
      "Desbloquea la protección de congelación en esta pestaña antes de navegar a una URL no HTTP.",
    updateFreezeFailed: "Error al actualizar la URL de protección Congelar.",
    appliedAndUpdatedFreeze:
      "Aplicada y URL de protección Congelar actualizada.",
    applyFailed: "Error al aplicar la URL a la pestaña activa.",
    applied: "Aplicada a la pestaña activa."
  }
} as const
