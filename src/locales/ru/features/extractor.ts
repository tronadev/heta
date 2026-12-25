export const ruExtractor = {
  title: "Экспорт",
  capsule: {
    selected: "Выбрано: {{count}}",
    visible: {
      one: "{{count}} видимая вкладка",
      few: "{{count}} видимые вкладки",
      many: "{{count}} видимых вкладок",
      other: "{{count}} видимой вкладки"
    }
  },
  toolbar: {
    selectAllVisible: "Выбрать все видимые",
    refreshTabs: "Обновить вкладки",
    filterPlaceholder: "Фильтр URL..."
  },
  untitled: "Без названия",
  empty: {
    title: "Вкладки не найдены",
    noMatch: "Нет вкладок по запросу «{{query}}»",
    noTabs: "В текущем окне нет вкладок."
  },
  footer: {
    formatLabel: "Формат:",
    editFormat: "Изменить формат",
    rowCount: {
      one: "{{count}} строка",
      few: "{{count}} строки",
      many: "{{count}} строк",
      other: "{{count}} строки"
    }
  },
  preview: {
    title: "Предпросмотр экспорта",
    description: "Отформатированный список вкладок по текущему шаблону",
    countLabel: "строк"
  },
  formatDialog: {
    title: "Шаблон формата экспорта",
    description: "Настройте формат вывода строк экспортируемых вкладок",
    templateLabel: "Шаблон формата",
    templatePlaceholder: "<id>. <name> - <url>",
    insertParamsLabel: "Вставить параметры",
    insertParamTitle: "Нажмите, чтобы вставить {{param}}",
    livePreviewLabel: "Предпросмотр (первые 2 элемента)",
    previewPlaceholder: "Введите корректный шаблон для предпросмотра",
    saveTemplate: "Сохранить шаблон",
    saveTemplateTitle: "Сохранить шаблон (Ctrl+Enter)",
    invalidTemplate: "Некорректный шаблон.",
    params: {
      id: "Порядковый номер (1, 2, 3...)",
      idp: "Номер с ведущим нулём (01, 02, 03...)",
      url: "Полный URL вкладки",
      urlo: "Origin (схема://хост:порт)",
      urlp: "Путь URL (origin + pathname)",
      name: "Заголовок страницы"
    }
  },
  validation: {
    empty: "Шаблон не может быть пустым.",
    unsupportedParams: "Неподдерживаемые параметры: {{params}}"
  }
} as const
