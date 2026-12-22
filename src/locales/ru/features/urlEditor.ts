export const ruUrlEditor = {
  title: "Редактор URL",
  aboutTitle: "О редакторе URL",
  capsule: {
    params: {
      one: "{{count}} параметр",
      few: "{{count}} параметра",
      many: "{{count}} параметров",
      other: "{{count}} параметра"
    }
  },
  header: {
    clean: "Очистить",
    cleanCount: "Очистить ({{count}})",
    cleanTooltip: "Очистить URL — {{actions}}{{rules}}",
    unwrapAction: "раскрыть {{rule}}",
    cleanPathAction: "очистить путь от трекинга",
    removeParamsAction: {
      one: "удалить {{count}} трекинг-параметр",
      few: "удалить {{count}} трекинг-параметра",
      many: "удалить {{count}} трекинг-параметров",
      other: "удалить {{count}} трекинг-параметра"
    },
    reloadTitle: "Загрузить URL активной вкладки",
    reloadedTitle: "URL обновлён"
  },
  form: {
    currentUrl: "Текущий URL",
    currentUrlPlaceholder: "https://example.com/path?query=1#section",
    scheme: "Схема",
    schemePlaceholder: "https",
    host: "Хост",
    hostPlaceholder: "example.com",
    port: "Порт",
    portPlaceholder: "443",
    path: "Путь",
    pathPlaceholder: "/path/to/resource",
    fragment: "Якорь",
    fragmentPlaceholder: "section-name"
  },
  queryParams: {
    title: "Параметры запроса",
    clearAll: "Очистить все",
    clearAllTitle: "Удалить все параметры запроса",
    addParameter: "Добавить параметр",
    keyPlaceholder: "Ключ",
    valuePlaceholder: "Значение",
    keyAria: "Ключ параметра {{index}}",
    valueAria: "Значение параметра {{index}}",
    removeAria: "Удалить параметр {{name}}",
    removeTitle: "Удалить параметр",
    empty: "Параметров нет. Нажмите «Добавить параметр»."
  },
  preview: {
    title: "Предпросмотр",
    unpin: "Открепить",
    pinToBottom: "Закрепить снизу",
    unpinTitle: "Открепить предпросмотр",
    pinTitle: "Закрепить предпросмотр снизу",
    empty: "Нет данных для предпросмотра"
  },
  footer: {
    copyPreview: "Копировать URL",
    applyToTab: "Применить",
    applyTitle: "Применить к активной вкладке (Ctrl+Enter)"
  },
  infoDialog: {
    title: "Функция редактора URL",
    description:
      "Разбирайте URL, очищайте трекинг-параметры, меняйте компоненты и собирайте ссылку",
    useful1: "Схема — протокол (https, http)",
    useful2: "Хост — доменное имя или IP-адрес (example.com)",
    useful3: "Порт — необязательный номер порта (напр. 443, 8080)",
    useful4: "Путь — путь к ресурсу (напр. /app/dashboard)",
    useful5: "Параметры запроса — пары ключ/значение с удобным редактированием",
    useful6: "Якорь — часть после символа #",
    step1:
      "Введите или вставьте полный URL выше либо измените любой компонент ниже",
    step2:
      "При обнаружении трекинг-параметров или обёрток редиректа нажмите «Очистить»",
    step3: "Добавляйте, изменяйте или удаляйте параметры запроса",
    step4:
      "Нажмите Ctrl + Enter (или Cmd + Enter), чтобы сразу применить к вкладке",
    step5: "Используйте «Копировать URL» для копирования результата в буфер",
    feature1: "Автоматически загружает URL активной вкладки при открытии",
    feature2:
      "Мгновенный разбор URL на редактируемые части с предпросмотром",
    feature3:
      "Кнопка очистки для общих трекинг-параметров и популярных сайтов (Google, YouTube, Amazon, Shopee, Facebook, X, TikTok, Reddit и др.)",
    feature4:
      "Автоматическая работа с заморозкой при изменении защищённых вкладок",
    feature5:
      "Фиксированная панель действий с копированием и переходом"
  },
  confirm: {
    clearTitle: "Очистить все параметры?",
    clearDescription: {
      one: "Удалить {{count}} параметр запроса? Это действие нельзя отменить.",
      few: "Удалить все {{count}} параметра запроса? Это действие нельзя отменить.",
      many: "Удалить все {{count}} параметров запроса? Это действие нельзя отменить.",
      other: "Удалить {{count}} параметра запроса? Это действие нельзя отменить."
    },
    clearConfirm: "Очистить всё"
  },
  toasts: {
    noActiveTabReload: "Нет URL активной вкладки для обновления.",
    cleaned: "URL очищен: {{details}}.",
    cleanedUnwrap: "раскрыто {{rule}}",
    cleanedPath: "очищен путь",
    cleanedParams: {
      one: "удалён {{count}} трекинг-параметр",
      few: "удалено {{count}} трекинг-параметра",
      many: "удалено {{count}} трекинг-параметров",
      other: "удалено {{count}} трекинг-параметра"
    },
    pinSaveFailed: "Не удалось сохранить закрепление предпросмотра.",
    copyFailed: "Не удалось скопировать URL."
  }
} as const
