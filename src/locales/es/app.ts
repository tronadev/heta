export const esApp = {
  brand: "Heta",
  slogan: "Asistente de pestañas",
  name: "Heta - Asistente de pestañas",
  description:
    "Gestiona sesiones de pestañas y URL en un solo espacio: abre, exporta, ordena, protege y enruta pestañas con reglas propias.",
  aboutSubtitle: "Asistente de pestañas y organizador de espacios",
  modes: {
    workspace: "Espacio",
    activeTab: "Pestaña activa",
    switchTo: "Cambiar a {{mode}}",
    switchToWorkspaceHint: "Cambiar a Espacio (1)",
    switchToActiveTabHint: "Cambiar a Pestaña activa (2)"
  },
  tabs: {
    "batch-url": "Lote",
    extractor: "Exportar",
    "block-site": "Bloquear",
    redirect: "Redirigir",
    instance: "Sesiones",
    profiles: "Perfiles",
    "freeze-tab": "Congelar",
    "url-editor": "Editor URL"
  },
  toolbar: {
    shortcuts: "Atajos de teclado",
    settings: "Ajustes de la extensión",
    about: "Acerca de Heta"
  },
  donate: {
    title: "Apoyar el proyecto",
    comingSoon: "Enlace próximamente",
    buyMeACoffee: "Buy Me a Coffee",
    githubSponsors: "GitHub Sponsors",
    vietqr: "VietQR (Banco VN)",
    authorPage: "Página de donaciones del autor"
  },
  about: {
    author: "Autor:",
    license: "Licencia:",
    linksTitle: "Enlaces y legal",
    sourceCode: "GitHub",
    changelog: "Registro de cambios",
    viewChangelog: "Ver registro de cambios",
    permissionsTitle: "Permisos",
    permissionsOptional: "opcional",
    permissionsHosts: "Acceso a sitios:",
    homePage: "Página principal",
    terms: "Términos de servicio",
    privacy: "Política de privacidad",
    attributionsTitle: "Atribuciones de código abierto",
    libraryCount: {
      one: "{{count}} librería",
      other: "{{count}} librerías"
    }
  },
  shortcuts: {
    title: "Atajos de teclado",
    description: "Navegación en la ventana y atajos globales de la extensión",
    tabs: {
      popup: "Ventana",
      extension: "Extensión"
    },
    popup: {
      switchWorkspace: {
        title: "Cambiar a Espacio",
        description:
          "Cambiar al grupo de herramientas de Espacio (Lote, Exportar, Bloquear, Redirigir, Sesiones, Perfiles)"
      },
      switchActiveTab: {
        title: "Cambiar a Pestaña activa",
        description:
          "Cambiar al grupo de herramientas de Pestaña activa (Congelar, Editor URL)"
      },
      prevTab: {
        title: "Pestaña anterior",
        description: "Ir a la pestaña anterior del modo actual"
      },
      nextTab: {
        title: "Pestaña siguiente",
        description: "Ir a la siguiente pestaña del modo actual"
      },
      closeDialog: {
        title: "Cerrar diálogo",
        description: "Cerrar rápidamente diálogos o modales abiertos"
      }
    },
    extension: {
      openPopup: {
        title: "Abrir ventana de Heta",
        description:
          "Abrir la ventana de Heta - Asistente de pestañas desde cualquier lugar"
      },
      toggleFreeze: {
        title: "Alternar Congelar (Pestaña activa)",
        description:
          "Activar o desactivar la protección Congelar en la pestaña http/https activa"
      },
      fallbackDescription: "Comando de la extensión del navegador",
      loading: "Cargando atajos del navegador...",
      empty: "No hay atajos de extensión registrados en este navegador.",
      customize: "Personalizar",
      footerDefault:
        "Reasigna los atajos globales en los ajustes del navegador.",
      footerFirefoxManual:
        "Abre about:addons -> Administrar atajos de extensión.",
      footerChromiumManual: "Abre {{url}} en tu navegador."
    }
  },
  settings: {
    title: "Ajustes",
    description: "Preferencias de apariencia, idioma y menú contextual",
    appearance: {
      title: "Apariencia",
      themeLabel: "Tema",
      themeDescription: "Seguir la apariencia del sistema o forzar un tema",
      themes: {
        system: "Sistema",
        light: "Claro",
        dark: "Oscuro"
      },
      languageLabel: "Idioma",
      languageDescription: "Seguir el idioma del navegador o elegirlo manualmente",
      languageAuto: "Automático ({{language}})"
    },
    contextMenu: {
      title: "Menú contextual",
      modes: {
        cascading: "En cascada",
        flat: "Plano",
        hidden: "Oculto"
      },
      linkedInstance: {
        label: "Sesión vinculada",
        description: "Acciones para añadir, enviar y sacar pestañas"
      },
      protectCurrentTab: {
        label: "Proteger pestaña actual",
        description: "Congelar, Antirredirección, Desproteger"
      },
      openUrl: {
        label: "Abrir enlace protegido",
        description: "Disponible en enlaces y contenido multimedia"
      },
      openSelection: {
        label: "Abrir selección protegida",
        description: "Disponible en texto seleccionado"
      }
    },
    redirect: {
      title: "Redirección",
      badgeLabel: "Mostrar insignia temporal al redirigir",
      badgeDescription:
        "Muestra brevemente una insignia en el icono de la extensión cuando se activa una regla de redirección."
    },
    diagnostics: {
      title: "Diagnóstico",
      urlInfoLabel: "Mostrar información de URL detectada en el menú contextual",
      urlInfoDescription:
        "Añade 2 elementos informativos debajo de \"Abrir asistente Heta\" con el destino detectado y la URL seleccionada (máx. {{maxLength}} caracteres)."
    }
  }
} as const
