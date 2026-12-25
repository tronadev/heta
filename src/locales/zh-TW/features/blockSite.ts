export const zhTWBlockSite = {
  title: "網站封鎖管理",
  aboutTitle: "關於封鎖網站功能",
  addBar: {
    placeholder: "要封鎖的網域或網址（例如 example.com 或 site.com/path）",
    bulkTitle: "新增多個網域／網址（批次新增）",
    blockDomain: "封鎖網域",
    blockDomainDesc: "封鎖整個網域（*.site.com）",
    blockUrlPath: "封鎖網址路徑",
    blockUrlPathDesc: "僅封鎖路徑（移除查詢參數）"
  },
  sort: {
    name: "名稱",
    date: "修改日期",
    status: "狀態"
  },
  item: {
    selectAria: "選取 {{domain}}",
    saveEdit: "儲存編輯",
    cancelEdit: "取消編輯",
    disableTitle: "停用封鎖此網域",
    enableTitle: "啟用封鎖此網域",
    editTitle: "編輯網域",
    removeTitle: "移除網域"
  },
  empty: {
    title: "尚無已封鎖的網域",
    description: "請在上方新增網域以開始使用。",
    noMatchTitle: "沒有符合的網域",
    noMatchDescription: "沒有符合目前狀態篩選條件的網域。"
  },
  bulkDialog: {
    title: "新增多個網域／網址",
    description: "貼上多個網域或網址路徑（每行一筆）",
    label: "網域與網址規則清單",
    hint: "系統會自動回報重複或無效的項目。",
    confirm: "新增網域",
    confirmTitle: "新增網域（Ctrl+Enter）"
  },
  infoDialog: {
    title: "網站封鎖功能",
    description: "在瀏覽器中封鎖特定網域的存取",
    useful1: "封鎖廣告與追蹤網域",
    useful2: "阻擋容易分心的網站",
    useful3: "營造專注的瀏覽環境",
    useful4: "封鎖惡意或不需要的網站",
    step1: "使用上方輸入欄位將網域加入封鎖清單",
    step2: "變更會自動套用至瀏覽器封鎖規則",
    step3: "瀏覽器將主動阻擋與這些網域的連線",
    step4: "連入與連出要求皆會被封鎖",
    feature1: "封鎖主網域與所有子網域（例如 example.com 會封鎖 www.example.com）",
    feature2: "封鎖所有資源類型（網頁、指令碼、圖片等）",
    feature3: "可編輯、切換或移除封鎖清單中的網域",
    feature4: "支援批次選取並同時管理多個網域"
  },
  confirm: {
    removeTitle: "要移除已封鎖的網域嗎？",
    removeDescription: "確定要解除封鎖並移除「{{domain}}」嗎？",
    disableSelectedTitle: "要停用 {{count}} 個所選網域嗎？",
    disableSelectedDescription: "這將暫停封鎖 {{count}} 個目前啟用中的所選網域。",
    enableSelectedTitle: "要啟用 {{count}} 個所選網域嗎？",
    enableSelectedDescription: "這將重新啟用封鎖 {{count}} 個已暫停的所選網域。",
    deleteSelectedTitle: "要移除 {{count}} 個所選網域嗎？",
    deleteSelectedDescription:
      "這將從封鎖清單中移除 {{count}} 個所選網域，並恢復正常存取。"
  },
  toasts: {
    invalidPattern: "無效的網域或網址規則。",
    invalidDomain: "無效的網域。",
    invalidActiveTab: "目前分頁不是有效的 HTTP 網址。",
    extractDomainFailed: "無法從目前分頁擷取網域。",
    extractPathFailed: "無法從目前分頁擷取網址路徑。",
    blockedDomain: "已封鎖網域「{{domain}}」。",
    blockedPath: "已封鎖網址路徑「{{path}}」。",
    noValidDomains: "未提供有效的網域。",
    bulkAddedAll: {
      other: "已封鎖 {{count}} 個網域。"
    },
    bulkAddedPartial: {
      other: "已封鎖 {{count}} 個 · {{skipped}}。"
    },
    bulkAddedNone: "未封鎖任何網域：{{skipped}}。"
  },
  validation: {
    empty: "輸入內容不能為空。",
    invalidHost: "網址規則中的網域／主機無效。",
    minSegments: "網域至少須包含兩個區段（例如 example.com）。",
    invalidFormat: "網域格式無效。",
    duplicate: "此網域或規則已在封鎖清單中。"
  }
} as const
