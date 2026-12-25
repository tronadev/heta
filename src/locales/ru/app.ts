export const ruApp = {
  brand: "Heta",
  slogan: "Помощник вкладок",
  name: "Heta - Помощник вкладок",
  description:
    "Управляйте сессиями вкладок и URL в одном пространстве: открывайте, экспортируйте, защищайте и направляйте их по правилам.",
  aboutSubtitle: "Помощник вкладок и органайзер пространства",
  modes: {
    workspace: "Пространство",
    activeTab: "Активная вкладка",
    switchTo: "Переключиться на «{{mode}}»",
    switchToWorkspaceHint: "Переключиться на Пространство (1)",
    switchToActiveTabHint: "Переключиться на Активную вкладку (2)"
  },
  tabs: {
    "batch-url": "Пакет",
    extractor: "Экспорт",
    "block-site": "Блок",
    redirect: "Редирект",
    instance: "Сессии",
    profiles: "Профили",
    "freeze-tab": "Заморозка",
    "url-editor": "URL"
  },
  toolbar: {
    shortcuts: "Горячие клавиши",
    settings: "Настройки расширения",
    about: "О Heta"
  },
  donate: {
    title: "Поддержать проект",
    comingSoon: "Ссылка скоро появится",
    buyMeACoffee: "Buy Me a Coffee",
    githubSponsors: "GitHub Sponsors",
    vietqr: "VietQR (VN Bank)",
    authorPage: "Страница поддержки автора"
  },
  about: {
    author: "Автор:",
    license: "Лицензия:",
    linksTitle: "Ссылки и правовая информация",
    sourceCode: "GitHub",
    changelog: "Журнал изменений",
    viewChangelog: "Открыть журнал изменений",
    permissionsTitle: "Разрешения",
    permissionsOptional: "необязательно",
    permissionsHosts: "Доступ к сайтам:",
    homePage: "Главная страница",
    terms: "Условия использования",
    privacy: "Политика конфиденциальности",
    attributionsTitle: "Сторонние библиотеки",
    libraryCount: {
      one: "{{count}} библиотека",
      few: "{{count}} библиотеки",
      many: "{{count}} библиотек",
      other: "{{count}} библиотеки"
    }
  },
  shortcuts: {
    title: "Горячие клавиши",
    description: "Навигация в окне и глобальные сочетания расширения",
    tabs: {
      popup: "Окно",
      extension: "Расширение"
    },
    popup: {
      switchWorkspace: {
        title: "Пространство",
        description:
          "Переключиться к инструментам пространства (Пакет, Экспорт, Блок, Редирект, Сессии, Профили)"
      },
      switchActiveTab: {
        title: "Активная вкладка",
        description:
          "Переключиться к инструментам активной вкладки (Заморозка, URL)"
      },
      prevTab: {
        title: "Предыдущая вкладка",
        description: "Перейти к предыдущей вкладке в текущем режиме"
      },
      nextTab: {
        title: "Следующая вкладка",
        description: "Перейти к следующей вкладке в текущем режиме"
      },
      closeDialog: {
        title: "Закрыть окно",
        description: "Быстро закрыть открытый диалог или модальное окно"
      }
    },
    extension: {
      openPopup: {
        title: "Открыть окно Heta",
        description: "Открыть окно Heta - Помощник вкладок из любого места"
      },
      toggleFreeze: {
        title: "Заморозка (активная вкладка)",
        description:
          "Включить или выключить заморозку для текущей http/https-вкладки"
      },
      fallbackDescription: "Команда расширения браузера",
      loading: "Загрузка сочетаний клавиш...",
      empty: "В этом браузере не зарегистрированы сочетания расширения.",
      customize: "Настроить",
      footerDefault: "Переназначить глобальные сочетания можно в настройках браузера.",
      footerFirefoxManual: "Откройте about:addons -> Управление сочетаниями клавиш.",
      footerChromiumManual: "Откройте {{url}} в браузере."
    }
  },
  settings: {
    title: "Настройки",
    description: "Оформление, язык и контекстное меню",
    appearance: {
      title: "Оформление",
      themeLabel: "Тема",
      themeDescription: "Следовать теме системы или задать вручную",
      themes: {
        system: "Системная",
        light: "Светлая",
        dark: "Тёмная"
      },
      languageLabel: "Язык",
      languageDescription: "Следовать языку браузера или выбрать вручную",
      languageAuto: "Авто ({{language}})"
    },
    contextMenu: {
      title: "Контекстное меню",
      modes: {
        cascading: "Каскадное",
        flat: "Плоское",
        hidden: "Скрыто"
      },
      linkedInstance: {
        label: "Связанная сессия",
        description: "Действия «Добавить», «Перенести» и «Извлечь»"
      },
      protectCurrentTab: {
        label: "Защитить текущую вкладку",
        description: "Заморозка, Анти-редирект, Снять защиту"
      },
      openUrl: {
        label: "Открыть ссылку с защитой",
        description: "Для ссылок и медиафайлов"
      },
      openSelection: {
        label: "Открыть выделение с защитой",
        description: "Для выделенного текста"
      }
    },
    redirect: {
      title: "Редирект",
      badgeLabel: "Показывать значок при редиректе",
      badgeDescription:
        "На короткое время показывает значок на иконке расширения при срабатывании правила редиректа."
    },
    diagnostics: {
      title: "Диагностика",
      urlInfoLabel: "Показывать найденный URL в контекстном меню",
      urlInfoDescription:
        "Добавляет 2 информационных пункта под «Открыть помощник Heta» с целевым и выделенным URL (макс. {{maxLength}} симв.)."
    }
  }
} as const
