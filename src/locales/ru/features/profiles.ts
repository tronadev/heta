export const ruProfiles = {
  title: "Менеджер профилей",
  aboutTitle: "О функции профилей",
  header: {
    exportAllAria: "Экспортировать все профили в JSON",
    exportEmptyTitle: "Нет профилей для экспорта",
    importTitle: "Импортировать профили из JSON"
  },
  capsule: {
    profiles: {
      one: "{{count}} профиль",
      few: "{{count}} профиля",
      many: "{{count}} профилей",
      other: "{{count}} профиля"
    }
  },
  card: {
    scopeCount: {
      one: "{{count}} раздел",
      few: "{{count}} раздела",
      many: "{{count}} разделов",
      other: "{{count}} раздела"
    },
    includedScopesTitle: "Включённые разделы:\n{{items}}",
    noScopesTitle: "Нет включённых разделов",
    saveAria: "Сохранить текущее состояние в {{name}}",
    saveTitle: "Сохранить текущее пространство в этот профиль",
    reapplyAria: "Повторно применить активный профиль {{name}}",
    loadAria: "Загрузить профиль {{name}}",
    reapplyTitle: "Активный профиль (нажмите для повторного применения)",
    loadTitle: "Загрузить / активировать этот профиль",
    moreOptionsAria: "Ещё для {{name}}"
  },
  scopes: {
    batchUrl: {
      label: "Пакет ссылок",
      description: "Пакет ссылок",
      summaryUrls: "Пакет ссылок ({{count}} URL)",
      summaryPattern: "Пакет ссылок (шаблон)"
    },
    extractor: {
      label: "Экспорт URL",
      description: "Экспорт URL"
    },
    blockSite: {
      label: "Блокировка сайтов",
      description: "Блокировка сайтов"
    },
    redirect: {
      label: "Правила редиректа",
      description: "Правила редиректа"
    },
    instances: {
      label: "Сессии",
      description: "Сессии (пространства и вкладки)"
    },
    summaryCount: "{{label}} ({{count}})",
    summaryEmpty: "{{label}} (пусто — очистит текущее)"
  },
  empty: {
    title: "Нет доступных профилей",
    descriptionPrefix: "Нажмите ",
    createHighlight: "+ Создать",
    orText: " или ",
    importHighlight: "Импорт",
    descriptionSuffix: ", чтобы начать."
  },
  formDialog: {
    createTitle: "Создать профиль",
    editTitle: "Изменить профиль",
    createDescription:
      "Сохраните настройки расширения с выбором разделов",
    editDescription: "Обновите описание и включённые разделы профиля",
    nameLabel: "Название профиля",
    namePlaceholder: "напр. Работа, Разработка, Покупки",
    descriptionLabel: "Описание",
    optionalLabel: "(необязательно)",
    descriptionPlaceholder: "Заметки о данном профиле...",
    includedScopesLabel: "Включённые разделы",
    editScopesHint:
      "Снятые разделы будут удалены; новые — сохранят текущее состояние; неизменённые сохранят прежний снимок.",
    createButton: "Создать профиль",
    invalidName: "Некорректное название профиля.",
    selectAtLeastOneScope:
      "Выберите хотя бы один раздел для включения в профиль.",
    createFailed: "Не удалось создать профиль.",
    updateFailed: "Не удалось обновить профиль."
  },
  infoDialog: {
    title: "Функция менеджера профилей",
    description:
      "Сохраняйте, загружайте и переключайте конфигурации расширения",
    useful1: "Сохранения текущего состояния расширения в виде профилей",
    useful2: "Переключения между настройками для работы, учёбы и поиска",
    useful3: "Резервного копирования и восстановления через JSON",
    useful4:
      "Выбора разделов для сохранения (Пакет, Экспорт, Блок, Редирект, Сессии)",
    step1: "Нажмите «+ Создать» и выберите нужные разделы",
    step2:
      "Нажмите «Сохранить» на карточке профиля, чтобы обновить его снимок",
    step3:
      "Нажмите «Загрузить», чтобы применить только включённые разделы, не затрагивая остальные",
    step4:
      "Используйте меню (...), чтобы изменить, экспортировать или удалить профиль",
    feature1:
      "Гибкий выбор разделов: Пакет, Экспорт, Блокировка, Редирект, Сессии",
    feature2: "Импорт и экспорт профилей в формате JSON",
    feature3: "Индикатор активного профиля с быстрым обновлением",
    feature4: "Автоматическая фиксация времени всех изменений"
  },
  confirm: {
    saveTitle: "Обновить профиль «{{name}}»?",
    saveDescription:
      "Перезаписать снимок разделов: {{scopes}} текущим состоянием?",
    saveConfirm: "Сохранить",
    loadTitle: "Загрузить профиль «{{name}}»?",
    loadDescription:
      "Будут заменены следующие разделы: {{scopes}}. Остальные разделы останутся без изменений.",
    loadConfirm: "Загрузить",
    deleteTitle: "Удалить профиль «{{name}}»?",
    deleteDescription:
      "Удалить профиль «{{name}}»? Это действие нельзя отменить.",
    deleteConfirm: "Удалить"
  },
  toasts: {
    imported: "Импортировано профилей: {{count}}.",
    invalidJson: "Некорректный JSON-файл профиля.",
    noProfilesToExport: "Нет профилей для экспорта."
  },
  validation: {
    nameRequired: "Укажите название профиля.",
    nameMinLength: "Название профиля должно содержать минимум 2 символа.",
    nameDuplicate: "Профиль с таким названием уже существует."
  },
  messages: {
    createdAndActivated: "Создан и активирован профиль «{{name}}».",
    notFound: "Профиль не найден.",
    updated: "Обновлён профиль «{{name}}».",
    snapshotSaveFailed: "Не удалось обновить снимок профиля.",
    snapshotSaved: "Текущее пространство сохранено в «{{name}}».",
    applyStateFailed: "Не удалось применить состояние профиля.",
    restoreInstancesFailed: "Не удалось восстановить сессии профиля.",
    activated: "Активирован профиль «{{name}}».",
    activateFailed: "Не удалось активировать профиль.",
    deleteFailed: "Не удалось удалить профиль.",
    deleted: "Удалён профиль «{{name}}».",
    noValidProfilesInJson: "В JSON-файле не найдено корректных профилей.",
    importSaveFailed: "Не удалось сохранить импортированные профили."
  },
  importPage: {
    documentTitle: "Импорт профилей - Heta",
    dropzoneAria: "Загрузить JSON-файл",
    dropzoneHint:
      "Нажмите, чтобы выбрать файл .json, или перетащите его сюда. Поддерживаются экспорты профилей v1 и v2."
  }
} as const
