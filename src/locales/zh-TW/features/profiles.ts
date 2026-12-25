export const zhTWProfiles = {
  title: "設定檔管理",
  aboutTitle: "關於設定檔管理功能",
  header: {
    exportAllAria: "將所有設定檔匯出為 JSON",
    exportEmptyTitle: "沒有可匯出的設定檔",
    importTitle: "從 JSON 匯入設定檔"
  },
  capsule: {
    profiles: {
      other: "{{count}} 個設定檔"
    }
  },
  card: {
    scopeCount: {
      other: "{{count}} 個範圍"
    },
    includedScopesTitle: "包含範圍：\n{{items}}",
    noScopesTitle: "未包含任何範圍",
    saveAria: "將目前狀態儲存至 {{name}}",
    saveTitle: "將目前工作區儲存至此設定檔",
    reapplyAria: "重新套用使用中的設定檔 {{name}}",
    loadAria: "載入設定檔 {{name}}",
    reapplyTitle: "使用中的設定檔（點擊重新套用）",
    loadTitle: "載入／啟用此設定檔",
    moreOptionsAria: "{{name}} 的更多選項"
  },
  scopes: {
    batchUrl: {
      label: "批次連結",
      description: "批次連結",
      summaryUrls: "批次連結（{{count}} 個網址）",
      summaryPattern: "批次連結（規則）"
    },
    extractor: {
      label: "網址匯出",
      description: "網址匯出"
    },
    blockSite: {
      label: "封鎖網站",
      description: "封鎖網站"
    },
    redirect: {
      label: "重新導向規則",
      description: "重新導向規則"
    },
    instances: {
      label: "工作階段",
      description: "工作階段（已儲存的工作區與分頁）"
    },
    summaryCount: "{{label}}（{{count}}）",
    summaryEmpty: "{{label}}（空的 — 將清除目前內容）"
  },
  empty: {
    title: "尚無可用的設定檔",
    descriptionPrefix: "點擊 ",
    createHighlight: "+ 建立",
    orText: " 或 ",
    importHighlight: "匯入",
    descriptionSuffix: " 以開始使用。"
  },
  formDialog: {
    createTitle: "建立新設定檔",
    editTitle: "編輯設定檔",
    createDescription: "選擇特定範圍以儲存您的擴充功能設定",
    editDescription: "更新設定檔資訊與包含的範圍",
    nameLabel: "設定檔名稱",
    namePlaceholder: "例如：工作環境、開發配置、購物",
    descriptionLabel: "說明",
    optionalLabel: "（選填）",
    descriptionPlaceholder: "關於此設定檔的備註或說明...",
    includedScopesLabel: "包含範圍",
    editScopesHint:
      "取消勾選的範圍將會移除；新勾選的範圍將擷取目前工作區；未變更的範圍會保留原快照。",
    createButton: "建立設定檔",
    invalidName: "無效的設定檔名稱。",
    selectAtLeastOneScope: "請至少選擇一個要包含在此設定檔中的範圍。",
    createFailed: "建立設定檔失敗。",
    updateFailed: "更新設定檔失敗。"
  },
  infoDialog: {
    title: "設定檔管理功能",
    description: "儲存、載入並切換自訂的擴充功能設定",
    useful1: "將目前的擴充功能狀態儲存為可重複使用的設定檔",
    useful2: "在工作、學習或研究等不同配置之間切換",
    useful3: "透過 JSON 匯出／匯入備份及還原擴充功能資料",
    useful4: "自訂要儲存的範圍（批次、匯出、封鎖、重導、工作階段）",
    step1: "點擊「+ 建立」並選擇要包含的範圍以建立新設定檔",
    step2: "點擊任意設定檔卡片上的「儲存」，從目前工作區更新其快照",
    step3: "點擊「載入」以套用該設定檔包含的範圍，不會覆寫未選取的項目",
    step4: "使用選項選單（...）編輯資訊／範圍、匯出或刪除",
    feature1: "細緻的範圍選擇：批次連結、匯出、封鎖網站、重導、工作階段",
    feature2: "將設定檔匯出及匯入為標準 JSON 備份檔",
    feature3: "使用中設定檔的視覺標示與快速同步",
    feature4: "自動追蹤所有修改時間戳記"
  },
  confirm: {
    saveTitle: "要更新設定檔「{{name}}」嗎？",
    saveDescription: "要以目前工作區狀態覆寫以下範圍的快照嗎：{{scopes}}？",
    saveConfirm: "儲存快照",
    loadTitle: "要載入設定檔「{{name}}」嗎？",
    loadDescription:
      "這將取代您目前工作區中的以下範圍：{{scopes}}。未選取的範圍將保持不變。",
    loadConfirm: "載入設定檔",
    deleteTitle: "要刪除設定檔「{{name}}」嗎？",
    deleteDescription: "確定要刪除設定檔「{{name}}」嗎？此操作無法復原。",
    deleteConfirm: "刪除設定檔"
  },
  toasts: {
    imported: "已匯入 {{count}} 個設定檔。",
    invalidJson: "無效的設定檔 JSON 檔案。",
    noProfilesToExport: "沒有可匯出的設定檔。"
  },
  validation: {
    nameRequired: "請輸入設定檔名稱。",
    nameMinLength: "設定檔名稱至少需要 2 個字元。",
    nameDuplicate: "設定檔名稱已存在。"
  },
  messages: {
    createdAndActivated: "已建立並啟用「{{name}}」。",
    notFound: "找不到設定檔。",
    updated: "已更新設定檔「{{name}}」。",
    snapshotSaveFailed: "更新設定檔快照失敗。",
    snapshotSaved: "已將目前工作區儲存至「{{name}}」。",
    applyStateFailed: "套用設定檔狀態失敗。",
    restoreInstancesFailed: "還原設定檔工作階段失敗。",
    activated: "已啟用設定檔「{{name}}」。",
    activateFailed: "啟用設定檔失敗。",
    deleteFailed: "刪除設定檔失敗。",
    deleted: "已刪除設定檔「{{name}}」。",
    noValidProfilesInJson: "JSON 檔案中找不到有效的設定檔。",
    importSaveFailed: "儲存匯入的設定檔失敗。"
  },
  importPage: {
    documentTitle: "匯入設定檔 - Heta",
    dropzoneAria: "上傳 JSON 檔案",
    dropzoneHint:
      "點擊選擇 .json 檔案，或將其拖放到此處。支援 v1 和 v2 設定檔匯出格式。"
  }
} as const
