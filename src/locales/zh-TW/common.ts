export const zhTWCommon = {
  actions: {
    add: "新增",
    addMultiple: "批次新增",
    apply: "套用",
    back: "返回",
    cancel: "取消",
    clear: "清除",
    clearAll: "全部清除",
    close: "關閉",
    confirm: "確認",
    continue: "繼續",
    copy: "複製",
    copyAll: "全部複製",
    copied: "已複製！",
    copiedUrl: "已複製網址",
    create: "建立",
    delete: "刪除",
    deleteSelected: "刪除所選",
    deleteSelectedConfirm: "刪除所選項目",
    disableSelected: "停用所選",
    disableSelectedConfirm: "停用所選項目",
    download: "下載",
    edit: "編輯",
    enableSelected: "啟用所選",
    enableSelectedConfirm: "啟用所選項目",
    export: "匯出",
    import: "匯入",
    load: "載入",
    moreOptions: "更多選項",
    open: "開啟",
    refresh: "重新整理",
    remove: "移除",
    reset: "重設",
    resetFilter: "重設篩選",
    save: "儲存",
    saveChanges: "儲存變更",
    selectAll: "全選",
    show: "顯示",
    unpin: "取消釘選"
  },
  states: {
    adding: "新增中...",
    creating: "建立中...",
    loading: "載入中...",
    opening: "開啟中...",
    saving: "儲存中...",
    modifiedAt: "修改時間：{{date}}",
    none: "（無）"
  },
  bulk: {
    actions: "批次操作",
    actionsCount: "批次操作（{{count}}）",
    selectAll: "全選",
    clearSelection: "清除選取",
    invertSelection: "反向選取",
    duplicates: {
      other: "{{count}} 個重複項目"
    },
    invalid: "{{count}} 個無效項目",
    addedAll: "已{{action}} {{count}} 個{{entity}}。",
    addedPartial: "已{{action}} {{count}} 個 · {{skipped}}。",
    addedNone: "未新增任何{{entity}}：{{skipped}}。"
  },
  sortFilter: {
    label: "排序與篩選",
    sortBy: "排序方式",
    status: "狀態",
    reset: "重設",
    asc: "升冪",
    desc: "降冪",
    all: "全部",
    active: "啟用中",
    disabled: "已停用",
    paused: "已暫停",
    oldest: "最舊",
    newest: "最新",
    aToZ: "A–Z",
    zToA: "Z–A"
  },
  modal: {
    close: "關閉",
    closeWithKey: "關閉（`）",
    closeWithKeys: "關閉（` 或 Esc）"
  },
  dialog: {
    usefulFor: "適用情境：",
    howToUse: "使用方式：",
    features: "功能特色：",
    keyFeatures: "主要功能："
  },
  counts: {
    selected: "已選取 {{count}} 項",
    active: "{{count}} 項啟用中",
    total: "共 {{count}} 項"
  },
  preview: {
    noItems: "沒有可顯示的項目。"
  }
} as const
