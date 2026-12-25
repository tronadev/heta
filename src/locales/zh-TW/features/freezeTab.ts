export const zhTWFreezeTab = {
  title: "目前分頁防護",
  toolbar: {
    infoAria: "模式說明與幫助",
    infoTitle: "模式說明與幫助",
    openAria: "在保護分頁中開啟",
    openTitle: "在保護分頁中開啟",
    refreshAria: "重新整理分頁狀態",
    refreshTitle: "重新整理分頁狀態"
  },
  hostAccess: {
    warning: "凍結與防重導規則需要網站存取權限。",
    grantButton: "授予權限",
    granted: "已授予網站存取權限。",
    required: "必須授予網站存取權限才能套用分頁防護。"
  },
  noHttpTab: "請先切換至有效的網頁（http/https）以啟用分頁凍結防護。",
  modes: {
    freeze: {
      label: "凍結模式",
      shortLabel: "凍結",
      description: "嚴格鎖定：阻擋連結跳轉、表單送出與重新導向",
      activeStatusLabel: "啟用中：完整導覽凍結",
      openButtonLabel: "以凍結模式開啟",
      openDescription: "立即鎖定分頁，阻擋所有導覽與重新導向。"
    },
    "anti-redirect": {
      label: "防重導",
      shortLabel: "防重導",
      description: "智慧鎖定：阻擋自動重新導向，允許手動點擊",
      activeStatusLabel: "啟用中：防重導防護",
      openButtonLabel: "以防重導模式開啟",
      openDescription: "阻擋自動重新導向，允許使用者點擊連結。"
    }
  },
  unlockTab: "解除鎖定",
  unlockAll: "全部解除鎖定",
  list: {
    title: "受保護的分頁",
    loading: "正在載入受保護的分頁...",
    emptyTitle: "目前沒有鎖定的分頁",
    emptyDescription:
      "切換至任意瀏覽器分頁，並選擇「凍結」或「防重導」以防止非預期的頁面跳轉。",
    editAria: "編輯 {{target}} 的網址",
    editTitle: "編輯鎖定的網址",
    switchAria: "切換至 {{target}}",
    switchTitle: "切換至此分頁",
    unlockAria: "解除鎖定 {{target}}",
    unlockTitle: "解除鎖定分頁"
  },
  openDialog: {
    title: "在保護分頁中開啟",
    description: "立即以防護模式開啟新網址",
    targetUrlLabel: "目標網址：",
    urlPlaceholder: "例如 https://example.com",
    urlHint: "輸入任何網域或完整網址，若省略通訊協定將自動補上 https://。",
    selectModeLabel: "選擇啟動的防護模式：",
    invalidUrl: "請輸入有效的 http/https 網址。",
    openFailed: "無法開啟保護分頁。",
    launchFailed: "啟動保護分頁失敗。"
  },
  editDialog: {
    title: "編輯受保護的網址",
    descriptionWithTitle: "更新「{{title}}」的鎖定網址",
    descriptionFallback: "更新此受保護分頁的鎖定網址",
    lockedUrlLabel: "鎖定網址：",
    urlPlaceholder: "例如 https://example.com",
    urlHint: "若省略通訊協定將自動補上 https://。",
    navigateCheckbox: "將分頁導向至新網址",
    saveUrl: "儲存網址",
    invalidUrl: "請輸入有效的 http/https 網址。",
    updateFailed: "更新鎖定網址失敗。"
  },
  infoDialog: {
    title: "分頁凍結與防護模式",
    description: "鎖定分頁以防止非預期的重新導向，或保留當前的頁面狀態",
    freezeTitle: "凍結模式 [徽章：F]",
    freezeIntro:
      "透過瀏覽器的 Declarative Net Request 規則，將分頁嚴格鎖定於目前網址。",
    freezePoint1: "阻擋頂層頁面導覽，包括同網域重新導向與 HTTP 302 轉址。",
    freezePoint2: "阻擋導覽連結（a[href]、area[href]）、表單送出與 meta refresh 標籤。",
    freezePoint3: "頁面內的控制項（如影片播放鈕、下拉選單與核取方塊）仍可正常操作。",
    antiTitle: "防重導模式 [徽章：A]",
    antiIntro: "智慧防護模式，可區分使用者主動操作與自動重新導向。",
    antiPoint1:
      "阻擋自動重新導向（JS location 指派、程式觸發點擊、meta refresh、背景計時器指令碼）。",
    antiPoint2:
      "允許真實的使用者連結點擊、表單送出、網址列輸入、書籤以及上一頁／下一頁導覽。",
    antiPoint3: "當您主動瀏覽至新頁面時，會自動更新鎖定的目標網址。",
    badgeTitle: "工具列徽章提示：",
    badgeDescription:
      "切換至受保護的分頁時，瀏覽器工具列上的擴充功能圖示會顯示橘色 F 徽章（凍結模式）或紫色 A 徽章（防重導模式）。"
  },
  confirm: {
    unlockTitle: "要解除鎖定受保護的分頁嗎？",
    unlockDescription: "確定要停用「{{title}}」的防護嗎？",
    thisTabFallback: "此分頁",
    unlockAllTitle: "要解除鎖定所有受保護的分頁嗎？",
    unlockAllDescription: "確定要停用所有 {{count}} 個受保護分頁的防護嗎？"
  },
  toasts: {
    updateFailed: "更新凍結狀態失敗。",
    unlockFailed: "解除鎖定分頁失敗。",
    unlockAllFailed: "解除鎖定所有分頁失敗。",
    switchFailed: "無法切換至該分頁。"
  },
  messages: {
    applyRuleFailed: "無法套用瀏覽器防護規則，請檢查網站存取權限。",
    saveStateFailed: "儲存分頁防護狀態失敗。",
    openTabFailed: "無法開啟新的瀏覽器分頁。",
    applyRuleNewTabFailed: "無法套用防護規則，請檢查網站權限。",
    tabOpenedRuleFailed: "分頁已開啟，但無法套用防護規則，請檢查網站權限。",
    persistNewTabFailed: "儲存新分頁的防護狀態失敗。",
    navigateFailed: "無法將受保護分頁導向目標網址。",
    entryNotFound: "找不到該受保護分頁項目。",
    updateRuleFailed: "無法更新瀏覽器防護規則，請檢查網站存取權限。",
    saveUpdatedUrlFailed: "儲存更新後的防護網址失敗。",
    unlockedTabs: "已解除鎖定 {{count}} 個分頁。",
    noProtectedTabs: "沒有可解除鎖定的受保護分頁。",
    unlockAllFailed: "解除鎖定所有受保護分頁失敗。",
    updateProtectionFailed: "更新分頁防護失敗。",
    cannotFreezeNonWeb: "無法凍結非網頁頁面。"
  }
} as const
