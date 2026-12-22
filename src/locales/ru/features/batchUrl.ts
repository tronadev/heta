export const ruBatchUrl = {
  title: "Пакет ссылок",
  linkCount: {
    one: "({{count}} ссылка)",
    few: "({{count}} ссылки)",
    many: "({{count}} ссылок)",
    other: "({{count}} ссылки)"
  },
  linkCountBare: {
    one: "{{count}} ссылка",
    few: "{{count}} ссылки",
    many: "{{count}} ссылок",
    other: "{{count}} ссылки"
  },
  toolbar: {
    addActiveTab: "Добавить URL активной вкладки в список",
    addActiveTabLocked: "Нельзя добавлять URL, пока идёт пакетное открытие",
    addedActiveTab: "URL активной вкладки добавлен",
    importPattern: "Импорт по шаблону",
    clearLinks: "Очистить ссылки"
  },
  textarea: {
    placeholder: "Вставьте URL (по одному на строку) или импортируйте по шаблону...",
    lockedTitle: "Идёт пакетное открытие. Сбросьте прогресс для редактирования.",
    lockedBadge: "Заблокировано (в процессе)"
  },
  controls: {
    sizeLabel: "Шаг:",
    openAll: "ВСЕ",
    openEach: "ПАКЕТОМ",
    resetProgress: "Сбросить прогресс",
    settingsTitle: "Настройки пакета",
    settingsButtonTitle: "Настройки пакетного открытия",
    openModeLabel: "Режим открытия:",
    modes: {
      normal: "Обычный",
      antiRedirect: "Анти-редирект",
      freeze: "Заморозка"
    },
    modeDescriptions: {
      normal: "Обычное открытие вкладок без защиты.",
      antiRedirect:
        "Блокирует автоматические редиректы, разрешая клики пользователя.",
      freeze: "Строго фиксирует каждую открытую вкладку на исходном URL."
    },
    moreActionsTitle: "Другие действия с текущими URL",
    addToInstance: "Добавить в сессию",
    createInstance: "Создать новую сессию",
    blockDomains: "Заблокировать домены",
    blockUrlPaths: "Заблокировать пути URL",
    openedProgress:
      "Открыта группа {{batch}} из {{totalBatches}} ({{opened}}/{{total}})",
    readyProgress: "Готово (всего URL: {{count}})"
  },
  patternDialog: {
    title: "Импорт по шаблону",
    step1Desc: "Настройте шаблон URL и диапазон ID",
    step2Desc: "Предпросмотр и подтверждение импорта",
    urlPatternLabel: "Шаблон URL",
    urlPatternPlaceholder: "https://example.com/item/{id}",
    prependWwwTitle: "Добавить https://www.",
    insertIdTitle: "Вставить подстановку {id}",
    idRangeLabel: "Диапазон ID",
    startIdPlaceholder: "Начальный ID",
    endIdPlaceholder: "Конечный ID",
    shiftRangeTitle: "Сдвинуть диапазон вперёд",
    previewLabel: "Предпросмотр URL",
    previewMore: "... (ещё {{count}} URL) ...",
    continueTitle: "Продолжить (Ctrl+Enter)",
    importTitle: "Импортировать (Ctrl+Enter)",
    importButton: "Импорт ({{count}} URL)",
    noUrlsGenerated: "URL не сгенерированы.",
    generateFailed: "Не удалось сгенерировать URL."
  },
  confirm: {
    clearTitle: "Очистить все URL?",
    clearDescription: "Будут удалены все {{count}} URL из списка.",
    clearConfirm: "Очистить",
    blockDomainsTitle: "Заблокировать найденные домены?",
    blockDomainsDescription:
      "Найдено уникальных доменов: {{count}}. Добавить их в список блокировки?",
    blockDomainsConfirm: "Заблокировать",
    blockPathsTitle: "Заблокировать найденные пути URL?",
    blockPathsDescription:
      "Найдено уникальных путей URL: {{count}}. Добавить их в список блокировки?",
    blockPathsConfirm: "Заблокировать"
  },
  toasts: {
    allOpenedReset: "Все URL уже открыты. Сброс прогресса.",
    invalidActiveTab: "Активная вкладка не является корректным HTTP URL.",
    urlAlreadyInList: "Этот URL уже есть в списке.",
    getActiveTabFailed: "Не удалось получить активную вкладку.",
    noValidDomains: "Не удалось извлечь корректные домены из URL.",
    noValidPaths: "Не удалось извлечь корректные пути из URL.",
    domainsAlreadyBlocked: "Все найденные домены уже в списке блокировки.",
    pathsAlreadyBlocked: "Все найденные пути уже в списке блокировки.",
    addedDomains: "Добавлено новых доменов в блокировку: {{count}}.",
    addedPaths: "Добавлено новых путей URL в блокировку: {{count}}.",
    addedToInstance: "URL добавлены в сессию «{{name}}».",
    addToInstanceFailed: "Не удалось добавить URL в сессию.",
    createdInstance: "Создана сессия «{{name}}» (URL: {{count}}).",
    createInstanceFailed: "Не удалось создать сессию."
  },
  validation: {
    patternRequired: "Введите шаблон URL.",
    missingPlaceholder: "Шаблон должен содержать {id}.",
    invalidNumbers: "Начальный и конечный ID должны быть числами.",
    startGreaterThanEnd: "Начальный ID должен быть меньше или равен конечному.",
    rangeTooLarge: "Диапазон слишком велик (макс. 10 000 URL)."
  }
} as const
