export const ruCommon = {
  actions: {
    add: "Добавить",
    addMultiple: "Добавить несколько",
    apply: "Применить",
    back: "Назад",
    cancel: "Отмена",
    clear: "Очистить",
    clearAll: "Очистить всё",
    close: "Закрыть",
    confirm: "Подтвердить",
    continue: "Продолжить",
    copy: "Копировать",
    copyAll: "Копировать всё",
    copied: "Скопировано!",
    copiedUrl: "URL скопирован",
    create: "Создать",
    delete: "Удалить",
    deleteSelected: "Удалить выбранные",
    deleteSelectedConfirm: "Удалить выбранные",
    disableSelected: "Отключить выбранные",
    disableSelectedConfirm: "Отключить выбранные",
    download: "Скачать",
    edit: "Изменить",
    enableSelected: "Включить выбранные",
    enableSelectedConfirm: "Включить выбранные",
    export: "Экспорт",
    import: "Импорт",
    load: "Загрузить",
    moreOptions: "Ещё",
    open: "Открыть",
    refresh: "Обновить",
    remove: "Удалить",
    reset: "Сбросить",
    resetFilter: "Сбросить фильтр",
    save: "Сохранить",
    saveChanges: "Сохранить",
    selectAll: "Выбрать все",
    show: "Показать",
    unpin: "Открепить"
  },
  states: {
    adding: "Добавление...",
    creating: "Создание...",
    loading: "Загрузка...",
    opening: "Открытие...",
    saving: "Сохранение...",
    modifiedAt: "Изменено: {{date}}",
    none: "(нет)"
  },
  bulk: {
    actions: "Массовые действия",
    actionsCount: "Действия ({{count}})",
    selectAll: "Выбрать все",
    clearSelection: "Снять выбор",
    invertSelection: "Инвертировать",
    duplicates: {
      one: "{{count}} дубликат",
      few: "{{count}} дубликата",
      many: "{{count}} дубликатов",
      other: "{{count}} дубликата"
    },
    invalid: "Некорректно: {{count}}",
    addedAll: "{{action}} {{count}} {{entity}}.",
    addedPartial: "{{action}} {{count}} · {{skipped}}.",
    addedNone: "Не добавлено ({{entity}}): {{skipped}}."
  },
  sortFilter: {
    label: "Сортировка и фильтр",
    sortBy: "Сортировка",
    status: "Статус",
    reset: "Сбросить",
    asc: "Возр.",
    desc: "Убыв.",
    all: "Все",
    active: "Активные",
    disabled: "Отключённые",
    paused: "На паузе",
    oldest: "Сначала старые",
    newest: "Сначала новые",
    aToZ: "А–Я",
    zToA: "Я–А"
  },
  modal: {
    close: "Закрыть",
    closeWithKey: "Закрыть (`)",
    closeWithKeys: "Закрыть (` или Esc)"
  },
  dialog: {
    usefulFor: "Полезно для:",
    howToUse: "Как использовать:",
    features: "Возможности:",
    keyFeatures: "Ключевые возможности:"
  },
  counts: {
    selected: "Выбрано: {{count}}",
    active: "Активно: {{count}}",
    total: "Всего: {{count}}"
  },
  preview: {
    noItems: "Нет элементов для отображения."
  }
} as const
