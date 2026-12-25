export const ruRedirect = {
  title: "Менеджер редиректов",
  aboutTitle: "О функции редиректов",
  addBar: {
    fromPlaceholder: "Откуда (напр. *.ads.com)",
    toPlaceholder: "Куда (напр. google.com)",
    preservePathAria: "Сохранять путь и параметры",
    preservePathOn: "Сохранять путь, query и hash: ВКЛ",
    preservePathOff: "Сохранять путь, query и hash: ВЫКЛ",
    bulkTitle: "Добавить несколько правил редиректа"
  },
  sort: {
    source: "Исходный URL",
    target: "Целевой URL",
    date: "Дата изменения",
    status: "Статус"
  },
  item: {
    fromPlaceholder: "Шаблон источника",
    toPlaceholder: "Целевой URL",
    selectAria: "Выбрать {{url}}",
    keepPathBadge: "путь",
    preservePathOnAria: "Отключить сохранение пути для {{url}}",
    preservePathOffAria: "Включить сохранение пути для {{url}}",
    preservePathOnTitle: "Сохранять путь, query и hash: ВКЛ (нажмите, чтобы выключить)",
    preservePathOffTitle: "Сохранять путь, query и hash: ВЫКЛ (нажмите, чтобы включить)",
    saveEdit: "Сохранить",
    cancelEdit: "Отмена",
    disableTitle: "Отключить правило редиректа",
    enableTitle: "Включить правило редиректа",
    editTitle: "Изменить правило",
    removeTitle: "Удалить правило"
  },
  empty: {
    title: "Нет правил редиректа",
    description: "Добавьте шаблон выше, чтобы начать.",
    noMatchTitle: "Нет совпадений",
    noMatchDescription: "Нет правил, соответствующих текущему фильтру."
  },
  bulkDialog: {
    title: "Добавить несколько правил редиректа",
    description:
      "Вводите каждое правило с новой строки (fromUrl и toUrl через пробел)",
    label: "Список правил (fromUrl toUrl)",
    hint: "Совет: к целевым URL без http:// или https:// автоматически добавится https://.",
    keepPath: "Сохранять путь и параметры",
    confirm: "Добавить",
    confirmTitle: "Добавить правила (Ctrl+Enter)"
  },
  infoDialog: {
    title: "Функция менеджера редиректов",
    description:
      "Автоматически перенаправляет запросы с одного шаблона URL на другой",
    useful1: "Перенаправления со старых доменов на новые адреса",
    useful2: "Блокировки рекламы и трекеров переходом на пустую страницу",
    useful3: "Создания быстрых ссылок на частые страницы",
    useful4: "Замены трекинговых URL более приватными аналогами",
    step1: "Введите исходный шаблон URL (поддерживаются маски с *)",
    step2:
      "Введите целевой URL (без протокола автоматически добавится https://)",
    step3: "Нажмите «+ Добавить» или клавишу Enter",
    step4: "Изменения автоматически синхронизируются с правилами браузера",
    feature1:
      "Поддержка масок (*.example.com или example.com)",
    feature2: "Массовое добавление нескольких правил сразу",
    feature3: "Встроенное редактирование и включение/выключение правил",
    feature4: "Мгновенная синхронизация через Declarative Net Request"
  },
  confirm: {
    removeTitle: "Удалить правило редиректа?",
    removeDescription:
      "Удалить правило с «{{fromUrl}}» на «{{toUrl}}»?",
    disableSelectedTitle: "Отключить выбранные правила ({{count}})?",
    disableSelectedDescription:
      "Приостановить редирект для активных выбранных правил ({{count}}).",
    enableSelectedTitle: "Включить выбранные правила ({{count}})?",
    enableSelectedDescription:
      "Возобновить редирект для приостановленных правил ({{count}}).",
    deleteSelectedTitle: "Удалить выбранные правила ({{count}})?",
    deleteSelectedDescription:
      "Выбранные правила ({{count}}) будут удалены из настроек."
  },
  toasts: {
    emptySource: "Исходный URL не может быть пустым.",
    emptyTarget: "Целевой URL не может быть пустым.",
    invalidRule: "Некорректное правило.",
    noValidRules: "Не указано ни одного корректного правила.",
    bulkAddedAll: {
      one: "Добавлено {{count}} правило редиректа.",
      few: "Добавлено {{count}} правила редиректа.",
      many: "Добавлено {{count}} правил редиректа.",
      other: "Добавлено {{count}} правила редиректа."
    },
    bulkAddedPartial: {
      one: "Добавлено {{count}} правило · {{skipped}}.",
      few: "Добавлено {{count}} правила · {{skipped}}.",
      many: "Добавлено {{count}} правил · {{skipped}}.",
      other: "Добавлено {{count}} правила · {{skipped}}."
    },
    bulkAddedNone: "Правила редиректа не добавлены: {{skipped}}."
  },
  validation: {
    emptySource: "Исходный URL не может быть пустым.",
    emptyTarget: "Целевой URL не может быть пустым.",
    minSegments: "Исходный шаблон должен содержать минимум две части.",
    invalidSourceFormat: "Некорректный формат исходного шаблона.",
    invalidTargetUrl: "Некорректный целевой URL.",
    duplicate: "Такое правило редиректа уже существует."
  }
} as const
