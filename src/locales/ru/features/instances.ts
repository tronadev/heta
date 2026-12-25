export const ruInstances = {
  title: "Менеджер сессий",
  aboutTitle: "О функции сессий",
  capsule: {
    instances: {
      one: "{{count}} сессия",
      few: "{{count}} сессии",
      many: "{{count}} сессий",
      other: "{{count}} сессии"
    },
    tabs: {
      one: "{{count}} вкладка",
      few: "{{count}} вкладки",
      many: "{{count}} вкладок",
      other: "{{count}} вкладки"
    },
    groups: {
      one: "{{count}} группа",
      few: "{{count}} группы",
      many: "{{count}} групп",
      other: "{{count}} группы"
    },
    clickToView: "Нажмите для просмотра",
    empty: "В этой сессии нет сохранённых вкладок.",
    untitledGroup: "Группа без названия",
    more: "... и ещё {{count}}"
  },
  card: {
    linkedTitle: "Связано с контекстным меню браузера",
    recentlySavedTitle: "Недавно сохранена",
    recentlyOpenedTitle: "Недавно открыта",
    addTabTitle: "Добавить активную вкладку (оставить открытой)",
    pushTabTitle: "Перенести активную вкладку (добавить и закрыть)",
    popTabTitle: "Извлечь вкладку (открыть верхнюю и убрать из сессии)",
    saveTabsTitle:
      "Сохранить все вкладки и группы текущего окна в эту сессию",
    openTabsTitle: "Открыть вкладки из этой сессии",
    openInBatch: "Открыть в пакете",
    linkMenu: "Связать с меню",
    unlinkMenu: "Отвязать от меню",
    empty: "Пусто"
  },
  empty: {
    title: "Нет сохранённых сессий",
    descriptionPrefix: "Нажмите ",
    descriptionHighlight: "+ Создать",
    descriptionSuffix: ", чтобы сохранить текущее пространство."
  },
  formDialog: {
    createTitle: "Создать новую сессию",
    editTitle: "Изменить сессию",
    createDescription: "Сохраните вкладки пространства как многоразовый снимок",
    editDescription: "Измените название, цвет и иконку сессии",
    nameLabel: "Название сессии",
    namePlaceholder: "напр. Исследование, Работа, Почитать позже",
    colorLabel: "Цветовая метка",
    iconLabel: "Иконка",
    withCurrentTabs: "Сохранить текущие открытые вкладки и группы",
    createButton: "Создать сессию",
    invalidName: "Некорректное название сессии.",
    createFailed: "Не удалось создать сессию.",
    updateFailed: "Не удалось обновить сессию."
  },
  openDialog: {
    title: "Открыть «{{name}}»",
    titleFallback: "Открыть сессию",
    description: "Выберите способ восстановления: {{summary}}",
    descriptionFallback: "Выберите режим открытия",
    tabGroupsUnsupported:
      "API Tab Groups не поддерживается в этой версии браузера.",
    flattenGroups: {
      one: "Объединяет {{count}} сохранённую группу в одну.",
      few: "Объединяет {{count}} сохранённые группы в одну.",
      many: "Объединяет {{count}} сохранённых групп в одну.",
      other: "Объединяет {{count}} сохранённой группы в одну."
    },
    confirm: "Открыть вкладки",
    modes: {
      append: {
        label: "Добавить",
        description: "Добавить вкладки в текущее окно (с группами)."
      },
      replace: {
        label: "Заменить все",
        description: "Заменить незакреплённые вкладки в текущем окне."
      },
      group: {
        label: "Новая группа вкладок",
        description: "Открыть все вкладки в одной новой группе с именем сессии."
      },
      newWindow: {
        label: "Новое окно",
        description: "Открыть вкладки в новом окне (с группами)."
      }
    }
  },
  selectDialog: {
    title: "Добавить в существующую сессию",
    description: "Выберите сессию для добавления URL ({{count}})",
    noInstances: "Сессии не найдены. Сначала создайте новую сессию.",
    tabCount: "Вкладок: {{count}}"
  },
  preview: {
    title: "Сессия: {{name}}",
    titleFallback: "Вкладки",
    description: "Сохранённые вкладки в «{{name}}»",
    instanceFallback: "Сессия",
    countLabel: "вкладок"
  },
  infoDialog: {
    title: "Функция менеджера сессий",
    description: "Создавайте, сохраняйте и восстанавливайте рабочие пространства",
    useful1: "Организации разных проектов, тем и рабочих процессов",
    useful2: "Быстрого переключения между наборами вкладок",
    useful3: "Сохранения и восстановления нужных конфигураций вкладок",
    useful4: "Удобного управления несколькими сессиями браузера",
    step1: "Нажмите «+ Создать», чтобы создать новую сессию",
    step2:
      "Используйте «Сохранить», чтобы записать текущие вкладки и группы Tab Groups",
    step3:
      "Используйте «Открыть» в режиме «Добавить», «Заменить все», «Новая группа вкладок» или «Новое окно»",
    step4: "Управляйте сессиями или удаляйте их в любое время",
    feature1: "Сохраняет названия, цвета и свёрнутость групп Tab Groups",
    feature2: "Цветовые метки и иконки для удобной навигации",
    feature3: "Предпросмотр числа вкладок и групп для каждой сессии",
    feature4: "Метки недавно сохранённых и недавно открытых сессий",
    feature5: "Автоматически запоминает последний режим открытия"
  },
  confirm: {
    overwriteTitle: "Перезаписать «{{name}}»?",
    overwriteDescription:
      "Все сохранённые вкладки ({{count}}) в «{{name}}» будут заменены вкладками и группами текущего окна.",
    overwriteConfirm: "Перезаписать",
    deleteTitle: "Удалить сессию «{{name}}»?",
    deleteDescription:
      "Сессия и все сохранённые вкладки внутри ({{count}}) будут удалены навсегда.",
    deleteWarning:
      "Все {{count}} сохранённых вкладок в этой сессии будут удалены безвозвратно.",
    deleteConfirm: "Удалить",
    openInBatchTitle: "Открыть в пакете ссылок?",
    openInBatchDescription:
      "Загрузить все URL ({{count}}) из «{{name}}» в Пакет ссылок и перейти на вкладку «Пакет»?",
    openInBatchConfirm: "Открыть в пакете",
    emptyTitle: "Очистить вкладки в «{{name}}»?",
    emptyDescription:
      "Все сохранённые вкладки ({{count}}) будут удалены из этой сессии. Сама сессия останется.",
    emptyConfirm: "Очистить"
  },
  toasts: {
    noSavedTabs: "В сессии «{{name}}» нет сохранённых вкладок.",
    noTabsForBatch: "В «{{name}}» нет вкладок для открытия в пакете.",
    alreadyEmpty: "Сессия «{{name}}» уже пуста.",
    updateFailed: "Не удалось обновить сессию."
  },
  validation: {
    nameRequired: "Укажите название сессии.",
    nameMinLength: "Название сессии должно содержать минимум 2 символа."
  },
  messages: {
    created: "Создана сессия «{{name}}».",
    createFailed: "Не удалось создать сессию.",
    noTabsToSave: "Нет вкладок для сохранения.",
    notFound: "Сессия не найдена.",
    saveFailed: "Не удалось сохранить сессию.",
    savedTabs: "Сохранено вкладок: {{count}}.",
    savedTabsWithGroups:
      "Сохранено вкладок: {{count}} (групп: {{groupCount}}).",
    noTabs: "В этой сессии нет вкладок.",
    openFailed: "Не удалось открыть вкладки.",
    openedAppend: "Добавлено вкладок: {{count}}.",
    openedReplace: "Пространство заменено ({{count}} вкл.).",
    openedGroup: "Открыто вкладок в новой группе: {{count}}.",
    openedNewWindow: "Открыто вкладок в новом окне: {{count}}.",
    noValidActiveTab: "Нет активной веб-вкладки.",
    updateFailed: "Не удалось обновить сессию.",
    pushedTab: "Вкладка перенесена в «{{name}}».",
    addedTab: "Вкладка добавлена в «{{name}}».",
    noValidUrls: "Нет корректных URL для добавления.",
    addedUrls: "Добавлено URL в «{{name}}»: {{count}}.",
    noTabsToPop: "В сессии нет вкладок для извлечения.",
    poppedTab: "Извлечена вкладка «{{title}}».",
    emptyFailed: "Не удалось очистить сессию.",
    emptiedTabs: "Все вкладки в «{{name}}» очищены.",
    deleteFailed: "Не удалось удалить сессию.",
    deleted: "Удалена сессия «{{name}}».",
    unlinkedMenu: "Сессия «{{name}}» отвязана от контекстного меню.",
    unlinkedMenuGeneric: "Сессия отвязана от контекстного меню.",
    linkedMenu: "Сессия «{{name}}» связана с контекстным меню браузера!",
    linkedMenuGeneric: "Сессия связана с контекстным меню браузера!"
  }
} as const
