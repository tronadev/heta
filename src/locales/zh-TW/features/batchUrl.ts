export const zhTWBatchUrl = {
  title: "批次連結",
  linkCount: {
    other: "（{{count}} 個連結）"
  },
  linkCountBare: {
    other: "{{count}} 個連結"
  },
  toolbar: {
    addActiveTab: "將目前分頁網址加入清單",
    addActiveTabLocked: "批次開啟進行中，無法新增網址",
    addedActiveTab: "已加入目前分頁網址",
    importPattern: "從規則匯入",
    clearLinks: "清除連結"
  },
  textarea: {
    placeholder: "在此貼上網址（每行一筆），或從規則匯入...",
    lockedTitle: "批次開啟進行中。請重設進度以編輯網址。",
    lockedBadge: "已鎖定（進行中）"
  },
  controls: {
    sizeLabel: "數量：",
    openAll: "全部",
    openEach: "逐批",
    resetProgress: "重設批次進度",
    settingsTitle: "批次設定",
    settingsButtonTitle: "批次開啟設定",
    openModeLabel: "開啟模式：",
    modes: {
      normal: "一般",
      antiRedirect: "防重導",
      freeze: "凍結"
    },
    modeDescriptions: {
      normal: "以標準方式開啟分頁，不啟用防護。",
      antiRedirect: "阻擋背景自動重新導向，同時允許使用者點擊。",
      freeze: "將每個開啟的分頁嚴格凍結於目標網址。"
    },
    moreActionsTitle: "目前網址的更多操作",
    addToInstance: "加入工作階段",
    createInstance: "建立新工作階段",
    blockDomains: "封鎖網域",
    blockUrlPaths: "封鎖網址路徑",
    openedProgress:
      "已開啟第 {{batch}}／{{totalBatches}} 批（{{opened}}/{{total}}）",
    readyProgress: "就緒（共 {{count}} 個網址）"
  },
  patternDialog: {
    title: "從規則匯入",
    step1Desc: "設定網址規則與 ID 範圍",
    step2Desc: "預覽並確認匯入",
    urlPatternLabel: "網址規則",
    urlPatternPlaceholder: "https://example.com/item/{id}",
    prependWwwTitle: "前置加入 https://www.",
    insertIdTitle: "插入 {id} 佔位符",
    idRangeLabel: "ID 範圍",
    startIdPlaceholder: "起始 ID",
    endIdPlaceholder: "結束 ID",
    shiftRangeTitle: "將範圍往後平移",
    previewLabel: "預覽產生的網址",
    previewMore: "...（還有 {{count}} 個網址）...",
    continueTitle: "繼續（Ctrl+Enter）",
    importTitle: "匯入（Ctrl+Enter）",
    importButton: "匯入 {{count}} 個網址",
    noUrlsGenerated: "未產生任何網址。",
    generateFailed: "產生網址失敗。"
  },
  confirm: {
    clearTitle: "要清除所有網址嗎？",
    clearDescription: "這將從批次清單中移除所有 {{count}} 個網址。",
    clearConfirm: "清除網址",
    blockDomainsTitle: "要封鎖擷取的網域嗎？",
    blockDomainsDescription:
      "從目前網址找到 {{count}} 個不重複的網域，是否要加入封鎖清單？",
    blockDomainsConfirm: "封鎖網域",
    blockPathsTitle: "要封鎖擷取的網址路徑嗎？",
    blockPathsDescription:
      "從目前網址找到 {{count}} 個不重複的網址路徑，是否要加入封鎖清單？",
    blockPathsConfirm: "封鎖網址路徑"
  },
  toasts: {
    allOpenedReset: "所有網址皆已開啟，正在重設進度。",
    invalidActiveTab: "目前分頁不是有效的 HTTP 網址。",
    urlAlreadyInList: "此網址已在清單中。",
    getActiveTabFailed: "無法取得目前分頁。",
    noValidDomains: "無法從網址中擷取有效網域。",
    noValidPaths: "無法從網址中擷取有效網址路徑。",
    domainsAlreadyBlocked: "所有擷取的網域皆已在封鎖清單中。",
    pathsAlreadyBlocked: "所有擷取的網址路徑皆已在封鎖清單中。",
    addedDomains: "已將 {{count}} 個新網域加入封鎖清單。",
    addedPaths: "已將 {{count}} 個新網址路徑加入封鎖清單。",
    addedToInstance: "已將網址加入工作階段「{{name}}」。",
    addToInstanceFailed: "無法將網址加入工作階段。",
    createdInstance: "已建立新工作階段「{{name}}」，包含 {{count}} 個網址。",
    createInstanceFailed: "建立工作階段失敗。"
  },
  validation: {
    patternRequired: "請輸入網址規則。",
    missingPlaceholder: "規則必須包含 {id} 佔位符。",
    invalidNumbers: "起始 ID 與結束 ID 必須是有效數字。",
    startGreaterThanEnd: "起始 ID 必須小於或等於結束 ID。",
    rangeTooLarge: "範圍過大（最多 10,000 個網址）。"
  }
} as const
