export const zhTWRedirect = {
  title: "重新導向管理",
  aboutTitle: "關於重新導向功能",
  addBar: {
    fromPlaceholder: "來源規則（例如 *.ads.com）",
    toPlaceholder: "目標網址（例如 google.com）",
    preservePathAria: "保留路徑與查詢參數",
    preservePathOn: "保留路徑、查詢參數與雜湊：開啟",
    preservePathOff: "保留路徑、查詢參數與雜湊：關閉",
    bulkTitle: "新增多條重新導向規則（批次新增）"
  },
  sort: {
    source: "來源網址",
    target: "目標網址",
    date: "修改日期",
    status: "狀態"
  },
  item: {
    fromPlaceholder: "來源規則",
    toPlaceholder: "目標網址",
    selectAria: "選取 {{url}}",
    keepPathBadge: "保留路徑",
    preservePathOnAria: "關閉 {{url}} 的保留路徑功能",
    preservePathOffAria: "開啟 {{url}} 的保留路徑功能",
    preservePathOnTitle: "保留路徑、查詢參數與雜湊：開啟（點擊關閉）",
    preservePathOffTitle: "保留路徑、查詢參數與雜湊：關閉（點擊開啟）",
    saveEdit: "儲存編輯",
    cancelEdit: "取消編輯",
    disableTitle: "停用此重新導向規則",
    enableTitle: "啟用此重新導向規則",
    editTitle: "編輯規則",
    removeTitle: "移除規則"
  },
  empty: {
    title: "尚無重新導向規則",
    description: "請在上方新增重新導向規則以開始使用。",
    noMatchTitle: "沒有符合的重新導向規則",
    noMatchDescription: "沒有符合目前狀態篩選條件的重新導向規則。"
  },
  bulkDialog: {
    title: "新增多條重新導向規則",
    description: "每行輸入一條規則（來源網址與目標網址之間以空白分隔）",
    label: "規則清單（來源網址 目標網址）",
    hint: "提示：未加上 http:// 或 https:// 的目標網址會自動補上 https://。",
    keepPath: "保留路徑與查詢參數",
    confirm: "新增規則",
    confirmTitle: "新增規則（Ctrl+Enter）"
  },
  infoDialog: {
    title: "重新導向管理功能",
    description: "自動將符合特定網址規則的要求重新導向至另一個網址",
    useful1: "將舊網域重新導向至新目的地",
    useful2: "透過導向至空白頁來阻擋廣告或追蹤器",
    useful3: "為常造訪的網頁建立自訂快捷網址",
    useful4: "將追蹤網址重新導向至重視隱私的替代網站",
    step1: "輸入來源網址規則（支援 * 萬用字元）",
    step2: "輸入目標網址（若省略通訊協定，將自動補上 https://）",
    step3: "點擊「+ 新增」或按 Enter",
    step4: "變更會自動同步至瀏覽器網路規則",
    feature1: "支援萬用字元規則（*.example.com 或 example.com）",
    feature2: "一次批次新增多條重新導向規則",
    feature3: "可即時編輯或個別啟用／停用每條規則",
    feature4: "自動即時同步至 Declarative Net Request"
  },
  confirm: {
    removeTitle: "要移除重新導向規則嗎？",
    removeDescription:
      "確定要移除從「{{fromUrl}}」導向至「{{toUrl}}」的規則嗎？",
    disableSelectedTitle: "要停用 {{count}} 條所選規則嗎？",
    disableSelectedDescription:
      "這將暫停 {{count}} 條目前啟用中所選規則的重新導向。",
    enableSelectedTitle: "要啟用 {{count}} 條所選規則嗎？",
    enableSelectedDescription:
      "這將重新啟用 {{count}} 條已暫停所選規則的重新導向。",
    deleteSelectedTitle: "要移除 {{count}} 條所選規則嗎？",
    deleteSelectedDescription: "這將從您的設定中移除 {{count}} 條所選規則。"
  },
  toasts: {
    emptySource: "來源網址不能為空。",
    emptyTarget: "目標網址不能為空。",
    invalidRule: "無效的規則。",
    noValidRules: "未提供有效的重新導向規則。",
    bulkAddedAll: {
      other: "已新增 {{count}} 條重新導向規則。"
    },
    bulkAddedPartial: {
      other: "已新增 {{count}} 條 · {{skipped}}。"
    },
    bulkAddedNone: "未新增任何重新導向規則：{{skipped}}。"
  },
  validation: {
    emptySource: "來源網址不能為空。",
    emptyTarget: "目標網址不能為空。",
    minSegments: "來源網址規則至少須包含兩個區段。",
    invalidSourceFormat: "來源網址規則格式無效。",
    invalidTargetUrl: "目標網址無效。",
    duplicate: "此重新導向規則已存在。"
  }
} as const
