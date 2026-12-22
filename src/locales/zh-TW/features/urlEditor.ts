export const zhTWUrlEditor = {
  title: "網址編輯器",
  aboutTitle: "關於網址編輯器功能",
  capsule: {
    params: {
      other: "{{count}} 個查詢參數"
    }
  },
  header: {
    clean: "清理",
    cleanCount: "清理（{{count}}）",
    cleanTooltip: "清理網址 — {{actions}}{{rules}}",
    unwrapAction: "解開 {{rule}}",
    cleanPathAction: "清理追蹤路徑",
    removeParamsAction: {
      other: "移除 {{count}} 個追蹤參數"
    },
    reloadTitle: "從目前分頁重新載入網址",
    reloadedTitle: "已重新載入網址"
  },
  form: {
    currentUrl: "目前網址",
    currentUrlPlaceholder: "https://example.com/path?query=1#section",
    scheme: "通訊協定",
    schemePlaceholder: "https",
    host: "主機",
    hostPlaceholder: "example.com",
    port: "連接埠",
    portPlaceholder: "443",
    path: "路徑",
    pathPlaceholder: "/path/to/resource",
    fragment: "片段",
    fragmentPlaceholder: "section-name"
  },
  queryParams: {
    title: "查詢參數",
    clearAll: "全部清除",
    clearAllTitle: "清除所有查詢參數",
    addParameter: "新增參數",
    keyPlaceholder: "鍵",
    valuePlaceholder: "值",
    keyAria: "參數 {{index}} 名稱",
    valueAria: "參數 {{index}} 數值",
    removeAria: "移除參數 {{name}}",
    removeTitle: "移除參數",
    empty: "尚無查詢參數。點擊「新增參數」即可加入。"
  },
  preview: {
    title: "預覽",
    unpin: "取消釘選",
    pinToBottom: "釘選至底部",
    unpinTitle: "取消將預覽釘選在底部",
    pinTitle: "將預覽釘選至底部",
    empty: "沒有可用的預覽"
  },
  footer: {
    copyPreview: "複製預覽網址",
    applyToTab: "套用至分頁",
    applyTitle: "套用至目前分頁（Ctrl+Enter）"
  },
  infoDialog: {
    title: "網址編輯器功能",
    description: "拆解網址、清除追蹤參數、編輯各個組件並重新組合",
    useful1: "通訊協定 — 如 https、http",
    useful2: "主機 — 網域名稱或 IP 位址（example.com）",
    useful3: "連接埠 — 選填的連接埠號碼（例如 443、8080）",
    useful4: "路徑 — 資源路徑（例如 /app/dashboard）",
    useful5: "查詢參數 — 可動態增刪修改的鍵／值配對",
    useful6: "片段 — # 後方的錨點部分",
    step1: "在「目前網址」輸入或貼上完整網址，或在下方直接修改各組件",
    step2: "當偵測到追蹤參數或重導包裹網址時，點擊標題列的「清理」移除",
    step3: "新增、移除或編輯個別查詢參數（鍵與值）",
    step4: "按 Ctrl + Enter（或 Cmd + Enter）立即套用至目前分頁",
    step5: "點擊「複製預覽網址」將組合好的網址複製到剪貼簿",
    feature1: "開啟時自動偵測並載入目前分頁網址",
    feature2: "將目前網址即時解析為可編輯組件並同步預覽",
    feature3:
      "智慧「清理網址」按鈕，支援常見追蹤參數與熱門網站（Google、YouTube、Amazon、Shopee、Facebook、X、TikTok、Reddit 等）",
    feature4: "將網址套用至受保護分頁時，自動整合凍結防護機制",
    feature5: "固定式操作列，可即時複製到剪貼簿並導覽分頁"
  },
  confirm: {
    clearTitle: "要清除所有參數嗎？",
    clearDescription: {
      other: "確定要移除所有 {{count}} 個查詢參數嗎？此操作無法復原。"
    },
    clearConfirm: "全部清除"
  },
  toasts: {
    noActiveTabReload: "沒有可重新載入的目前分頁網址。",
    cleaned: "已清理網址：{{details}}。",
    cleanedUnwrap: "已解開 {{rule}}",
    cleanedPath: "已清理路徑",
    cleanedParams: {
      other: "已移除 {{count}} 個追蹤參數"
    },
    pinSaveFailed: "儲存預覽釘選偏好失敗。",
    copyFailed: "複製網址失敗。"
  },
  validation: {
    invalidCurrentUrl: "請輸入包含通訊協定的完整有效網址（例如 https://example.com）。",
    decomposeFailed: "無法將目前分頁網址拆解為標準組件。",
    invalidScheme: "通訊協定必須以字母開頭，並僅使用有效的網址字元。",
    blockedScheme: "基於安全考量，通訊協定「{{scheme}}:」已被封鎖。",
    hostRequired: "主機為必填欄位。",
    invalidHostChars: "主機不可包含空格、斜線或通訊協定前綴。",
    portNotSupported: "「{{scheme}}:」網址不支援連接埠。",
    invalidPortRange: "連接埠必須是 1 到 65535 之間的數字。",
    invalidSyntax: "無效的主機或網址語法。",
    enterValidUrl: "請輸入要套用的有效網址。"
  },
  messages: {
    invalidUrl: "請輸入有效的網址。",
    noActiveTab: "目前沒有可用的分頁。",
    unlockBeforeNonHttp: "導向至非 HTTP 網址前，請先解除此分頁的凍結防護。",
    updateFreezeFailed: "更新凍結防護網址失敗。",
    appliedAndUpdatedFreeze: "已套用並更新凍結防護網址。",
    applyFailed: "套用網址至目前分頁失敗。",
    applied: "已套用至目前分頁。"
  }
} as const
