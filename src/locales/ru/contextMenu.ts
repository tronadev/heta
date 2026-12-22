export const ruContextMenu = {
  root: "Heta - Помощник вкладок",
  openHelper: "Открыть помощник Heta",
  instanceRoot: "Сессия «{{name}}»",
  tabCount: {
    one: "({{count}} вкладка)",
    few: "({{count}} вкладки)",
    many: "({{count}} вкладок)",
    other: "({{count}} вкладки)"
  },
  addTabCascading: "Добавить вкладку (оставить открытой)",
  pushTabCascading: "Перенести вкладку (добавить и закрыть)",
  popTabCascading: "Извлечь вкладку {{countLabel}}",
  addTabFlat: "Добавить в «{{name}}» (оставить)",
  pushTabFlat: "Перенести в «{{name}}» (закрыть)",
  popTabFlat: "Извлечь из «{{name}}» {{countLabel}}",
  protectCurrent: "Защитить текущую вкладку",
  openUrl: "Открыть URL в защищённой вкладке",
  openSelection: "Открыть выделенный URL с защитой",
  freezeMode: "Режим заморозки",
  antiRedirectMode: "Режим анти-редиректа",
  unprotectFull: "Снять защиту (выключить)",
  unprotectFlat: "Снять защиту",
  customizeOpen: "Настроить и открыть...",
  debugUrl: "URL",
  debugSelected: "Выделено",
  debugNone: "(нет)"
} as const
