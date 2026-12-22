export const zhCNFreezeTab = {
  title: "当前标签页保护",
  toolbar: {
    infoAria: "模式说明与帮助",
    infoTitle: "模式说明与帮助",
    openAria: "在受保护标签页中打开",
    openTitle: "在受保护标签页中打开",
    refreshAria: "刷新标签页状态",
    refreshTitle: "刷新标签页状态"
  },
  hostAccess: {
    warning: "冻结与防重定向规则需要网站访问权限。",
    grantButton: "授予权限",
    granted: "已授予网站访问权限。",
    required: "需要网站访问权限才能应用标签页保护。"
  },
  noHttpTab: "请切换到有效的网页（http/https）以启用标签页冻结保护。",
  modes: {
    freeze: {
      label: "冻结模式",
      shortLabel: "冻结",
      description: "严格锁定：拦截链接跳转、表单提交与重定向",
      activeStatusLabel: "已启用：全面导航冻结",
      openButtonLabel: "以冻结模式打开",
      openDescription: "立即锁定标签页，拦截所有导航与重定向。"
    },
    "anti-redirect": {
      label: "防重定向",
      shortLabel: "防重定向",
      description: "智能锁定：拦截自动重定向，允许用户点击",
      activeStatusLabel: "已启用：防重定向保护",
      openButtonLabel: "以防重定向模式打开",
      openDescription: "拦截自动重定向，允许手动点击链接。"
    }
  },
  unlockTab: "解锁标签页",
  unlockAll: "全部解锁",
  list: {
    title: "受保护的标签页",
    loading: "正在加载受保护的标签页...",
    emptyTitle: "当前没有锁定的标签页",
    emptyDescription:
      "切换到任意浏览器标签页并选择冻结或防重定向，即可防止意外跳转。",
    editAria: "编辑 {{target}} 的 URL",
    editTitle: "编辑锁定 URL",
    switchAria: "切换到 {{target}}",
    switchTitle: "切换到此标签页",
    unlockAria: "解锁 {{target}}",
    unlockTitle: "解锁标签页"
  },
  openDialog: {
    title: "在受保护标签页中打开",
    description: "立即以保护模式打开新 URL",
    targetUrlLabel: "目标 URL：",
    urlPlaceholder: "例如：https://example.com",
    urlHint: "输入任意域名或完整 URL。若省略协议将自动补全 https://。",
    selectModeLabel: "选择启动时的保护模式：",
    invalidUrl: "请输入有效的 http/https URL。",
    openFailed: "无法打开受保护标签页。",
    launchFailed: "启动受保护标签页失败。"
  },
  editDialog: {
    title: "编辑受保护 URL",
    descriptionWithTitle: "更新“{{title}}”的锁定 URL",
    descriptionFallback: "更新此受保护标签页的锁定 URL",
    lockedUrlLabel: "锁定 URL：",
    urlPlaceholder: "例如：https://example.com",
    urlHint: "若省略协议将自动补全 https://。",
    navigateCheckbox: "同时将标签页跳转到新 URL",
    saveUrl: "保存 URL",
    invalidUrl: "请输入有效的 http/https URL。",
    updateFailed: "更新锁定 URL 失败。"
  },
  infoDialog: {
    title: "冻结标签页与保护模式",
    description: "锁定标签页以防止意外重定向或保留当前页面状态",
    freezeTitle: "冻结模式 [角标：F]",
    freezeIntro:
      "使用浏览器 Declarative Net Request 规则将标签页严格锁定在当前 URL。",
    freezePoint1: "拦截顶层导航跳转，包括同域名重定向和 HTTP 302 跳转。",
    freezePoint2: "拦截导航链接（a[href]、area[href]）、表单提交和 meta 刷新标签。",
    freezePoint3: "视频播放按钮、下拉菜单、复选框等页内控件仍可正常使用。",
    antiTitle: "防重定向模式 [角标：A]",
    antiIntro: "智能保护模式，可区分用户主动导航与自动重定向。",
    antiPoint1:
      "拦截自动重定向（JS location 跳转、脚本模拟点击、meta 刷新、后台定时器跳转）。",
    antiPoint2:
      "允许可信的链接点击、表单提交、地址栏输入、书签访问以及前进/后退导航。",
    antiPoint3: "当您主动导航时，自动更新锁定的目标 URL。",
    badgeTitle: "工具栏角标指示：",
    badgeDescription:
      "切换到受保护的标签页时，浏览器工具栏上的扩展图标会显示橙色 F 角标（冻结模式）或紫色 A 角标（防重定向模式）。"
  },
  confirm: {
    unlockTitle: "解锁受保护标签页？",
    unlockDescription: "是否禁用“{{title}}”的保护？",
    thisTabFallback: "此标签页",
    unlockAllTitle: "解锁所有受保护标签页？",
    unlockAllDescription: "是否禁用全部 {{count}} 个受保护标签页的保护？"
  },
  toasts: {
    updateFailed: "更新冻结状态失败。",
    unlockFailed: "解锁标签页失败。",
    unlockAllFailed: "解锁全部标签页失败。",
    switchFailed: "无法切换到该标签页。"
  },
  messages: {
    applyRuleFailed: "无法应用浏览器保护规则，请检查网站访问权限。",
    saveStateFailed: "保存标签页保护状态失败。",
    openTabFailed: "无法打开新的浏览器标签页。",
    applyRuleNewTabFailed: "无法应用保护规则，请检查网站权限。",
    tabOpenedRuleFailed: "标签页已打开，但无法应用保护规则，请检查网站权限。",
    persistNewTabFailed: "保存新标签页的保护状态失败。",
    navigateFailed: "跳转受保护标签页失败。",
    entryNotFound: "未找到该受保护标签页记录。",
    updateRuleFailed: "无法更新浏览器保护规则，请检查网站访问权限。",
    saveUpdatedUrlFailed: "保存更新后的保护 URL 失败。",
    unlockedTabs: "已解锁 {{count}} 个标签页。",
    noProtectedTabs: "没有可解锁的受保护标签页。",
    unlockAllFailed: "解锁全部受保护标签页失败。",
    updateProtectionFailed: "更新标签页保护失败。",
    cannotFreezeNonWeb: "无法冻结非网页页面。"
  }
} as const
