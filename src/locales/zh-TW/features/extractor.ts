export const zhTWExtractor = {
  title: "匯出",
  capsule: {
    selected: "已選取 {{count}} 項",
    visible: {
      other: "{{count}} 個可見分頁"
    }
  },
  toolbar: {
    selectAllVisible: "選取所有可見分頁",
    refreshTabs: "重新整理分頁",
    filterPlaceholder: "篩選網址..."
  },
  untitled: "未命名",
  empty: {
    title: "找不到分頁",
    noMatch: "找不到符合「{{query}}」的分頁",
    noTabs: "目前視窗中沒有分頁。"
  },
  footer: {
    formatLabel: "格式：",
    editFormat: "編輯格式",
    rowCount: {
      other: "{{count}} 列"
    }
  },
  preview: {
    title: "擷取結果預覽",
    description: "依據目前範本格式化的分頁清單",
    countLabel: "列"
  },
  formatDialog: {
    title: "匯出格式範本",
    description: "自訂擷取分頁項目的輸出格式",
    templateLabel: "格式範本",
    templatePlaceholder: "<id>. <name> - <url>",
    insertParamsLabel: "插入參數",
    insertParamTitle: "點擊插入 {{param}}",
    livePreviewLabel: "即時預覽（前 2 筆）",
    previewPlaceholder: "輸入有效的格式範本以檢視預覽",
    saveTemplate: "儲存範本",
    saveTemplateTitle: "儲存範本（Ctrl+Enter）",
    invalidTemplate: "範本無效。",
    params: {
      id: "序號（1, 2, 3...）",
      idp: "補零序號（01, 02, 03...）",
      url: "分頁的完整網址",
      urlo: "來源（通訊協定://主機:連接埠）",
      urlp: "網址路徑（來源 + 路徑）",
      name: "網頁標題"
    }
  },
  validation: {
    empty: "範本不能為空。",
    unsupportedParams: "不支援的參數：{{params}}"
  }
} as const
