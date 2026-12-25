export const ruBlockSite = {
  title: "Блокировка сайтов",
  aboutTitle: "О функции блокировки сайтов",
  addBar: {
    placeholder:
      "Домен или URL (напр. example.com или site.com/path)",
    bulkTitle: "Добавить несколько доменов / URL",
    blockDomain: "Блокировать домен",
    blockDomainDesc: "Весь домен (*.site.com)",
    blockUrlPath: "Блокировать путь URL",
    blockUrlPathDesc: "Только путь (без параметров)"
  },
  sort: {
    name: "Имя",
    date: "Дата изменения",
    status: "Статус"
  },
  item: {
    selectAria: "Выбрать {{domain}}",
    saveEdit: "Сохранить",
    cancelEdit: "Отмена",
    disableTitle: "Отключить блокировку этого домена",
    enableTitle: "Включить блокировку этого домена",
    editTitle: "Изменить домен",
    removeTitle: "Удалить домен"
  },
  empty: {
    title: "Нет заблокированных доменов",
    description: "Добавьте домен выше, чтобы начать.",
    noMatchTitle: "Нет совпадений",
    noMatchDescription: "Нет доменов, соответствующих текущему фильтру."
  },
  bulkDialog: {
    title: "Добавить несколько доменов / URL",
    description: "Вставьте домены или пути URL (по одному на строку)",
    label: "Список доменов и шаблонов URL",
    hint: "Дубликаты и некорректные записи будут определены автоматически.",
    confirm: "Добавить",
    confirmTitle: "Добавить домены (Ctrl+Enter)"
  },
  infoDialog: {
    title: "Функция блокировки сайтов",
    description: "Запрещает доступ к указанным доменам во всём браузере",
    useful1: "Блокировки рекламы и трекеров",
    useful2: "Ограничения доступа к отвлекающим сайтам",
    useful3: "Работы без лишних отвлечений",
    useful4: "Блокировки вредоносных и нежелательных сайтов",
    step1: "Добавьте домены в список с помощью поля ввода выше",
    step2: "Изменения автоматически применяются к правилам браузера",
    step3: "Браузер будет блокировать подключения к этим доменам",
    step4: "Блокируются как входящие, так и исходящие запросы",
    feature1:
      "Блокировка основных доменов и всех поддоменов (напр. example.com блокирует www.example.com)",
    feature2: "Блокировка всех типов ресурсов (страниц, скриптов, изображений и т. д.)",
    feature3: "Редактирование, переключение и удаление записей",
    feature4: "Массовый выбор и управление несколькими доменами сразу"
  },
  confirm: {
    removeTitle: "Удалить домен из блокировки?",
    removeDescription:
      "Разблокировать и удалить «{{domain}}»?",
    disableSelectedTitle: "Отключить выбранные домены ({{count}})?",
    disableSelectedDescription:
      "Приостановить блокировку для активных выбранных доменов ({{count}}).",
    enableSelectedTitle: "Включить выбранные домены ({{count}})?",
    enableSelectedDescription:
      "Возобновить блокировку для приостановленных доменов ({{count}}).",
    deleteSelectedTitle: "Удалить выбранные домены ({{count}})?",
    deleteSelectedDescription:
      "Выбранные домены ({{count}}) будут удалены из списка, и доступ к ним восстановится."
  },
  toasts: {
    invalidPattern: "Некорректный домен или шаблон URL.",
    invalidDomain: "Некорректный домен.",
    invalidActiveTab: "Активная вкладка не является корректным HTTP URL.",
    extractDomainFailed: "Не удалось извлечь домен активной вкладки.",
    extractPathFailed: "Не удалось извлечь путь URL активной вкладки.",
    blockedDomain: "Домен «{{domain}}» заблокирован.",
    blockedPath: "Путь URL «{{path}}» заблокирован.",
    noValidDomains: "Не указано ни одного корректного домена.",
    bulkAddedAll: {
      one: "Заблокирован {{count}} домен.",
      few: "Заблокировано {{count}} домена.",
      many: "Заблокировано {{count}} доменов.",
      other: "Заблокировано {{count}} домена."
    },
    bulkAddedPartial: {
      one: "Заблокирован {{count}} домен · {{skipped}}.",
      few: "Заблокировано {{count}} домена · {{skipped}}.",
      many: "Заблокировано {{count}} доменов · {{skipped}}.",
      other: "Заблокировано {{count}} домена · {{skipped}}."
    },
    bulkAddedNone: "Домены не заблокированы: {{skipped}}."
  },
  validation: {
    empty: "Поле не может быть пустым.",
    invalidHost: "Некорректный домен/хост в шаблоне URL.",
    minSegments: "Домен должен содержать минимум две части (напр. example.com).",
    invalidFormat: "Некорректный формат домена.",
    duplicate: "Этот домен или шаблон уже заблокирован."
  }
} as const
