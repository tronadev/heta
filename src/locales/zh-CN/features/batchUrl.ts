export const zhCNBatchUrl = {
  title: "批量链接",
  linkCount: {
    other: "（{{count}} 个链接）"
  },
  linkCountBare: {
    other: "{{count}} 个链接"
  },
  toolbar: {
    addActiveTab: "将当前标签页 URL 添加到列表",
    addActiveTabLocked: "批量打开进行中，无法添加 URL",
    addedActiveTab: "已添加当前标签页 URL",
    importPattern: "通过模板导入",
    clearLinks: "清空链接"
  },
  textarea: {
    placeholder: "在此粘贴 URL（每行一个），或通过模板导入...",
    lockedTitle: "批量打开进行中。请先重置进度再编辑 URL。",
    lockedBadge: "已锁定（进行中）"
  },
  controls: {
    sizeLabel: "数量：",
    openAll: "全部",
    openEach: "逐批",
    resetProgress: "重置批量进度",
    settingsTitle: "批量设置",
    settingsButtonTitle: "批量打开设置",
    openModeLabel: "打开模式：",
    modes: {
      normal: "普通",
      antiRedirect: "防重定向",
      freeze: "冻结"
    },
    modeDescriptions: {
      normal: "标准方式打开标签页，不启用保护。",
      antiRedirect: "拦截后台自动重定向，同时允许用户手动点击。",
      freeze: "将每个打开的标签页严格冻结在其目标 URL。"
    },
    moreActionsTitle: "针对当前 URL 的更多操作",
    addToInstance: "添加到会话",
    createInstance: "新建会话",
    blockDomains: "拦截域名",
    blockUrlPaths: "拦截 URL 路径",
    openedProgress:
      "已打开第 {{batch}}/{{totalBatches}} 批（{{opened}}/{{total}}）",
    readyProgress: "已就绪（共 {{count}} 个 URL）"
  },
  patternDialog: {
    title: "通过模板导入",
    step1Desc: "配置 URL 模板和 ID 范围",
    step2Desc: "预览并确认导入",
    urlPatternLabel: "URL 模板",
    urlPatternPlaceholder: "https://example.com/item/{id}",
    prependWwwTitle: "添加 https://www. 前缀",
    insertIdTitle: "插入 {id} 占位符",
    idRangeLabel: "ID 范围",
    startIdPlaceholder: "起始 ID",
    endIdPlaceholder: "结束 ID",
    shiftRangeTitle: "向后平移范围",
    previewLabel: "预览生成的 URL",
    previewMore: "...（还有 {{count}} 个 URL）...",
    continueTitle: "继续（Ctrl+Enter）",
    importTitle: "导入（Ctrl+Enter）",
    importButton: "导入 {{count}} 个 URL",
    noUrlsGenerated: "未生成任何 URL。",
    generateFailed: "生成 URL 失败。"
  },
  confirm: {
    clearTitle: "清空所有 URL？",
    clearDescription: "这将从批量列表中移除全部 {{count}} 个 URL。",
    clearConfirm: "清空 URL",
    blockDomainsTitle: "拦截提取的域名？",
    blockDomainsDescription:
      "从当前 URL 中提取到 {{count}} 个不重复的域名。是否将它们添加到网站拦截列表？",
    blockDomainsConfirm: "拦截域名",
    blockPathsTitle: "拦截提取的 URL 路径？",
    blockPathsDescription:
      "从当前 URL 中提取到 {{count}} 个不重复的 URL 路径。是否将它们添加到拦截列表？",
    blockPathsConfirm: "拦截 URL 路径"
  },
  toasts: {
    allOpenedReset: "所有 URL 已全部打开，正在重置进度。",
    invalidActiveTab: "当前标签页不是有效的 HTTP URL。",
    urlAlreadyInList: "该 URL 已在列表中。",
    getActiveTabFailed: "获取当前标签页失败。",
    noValidDomains: "无法从 URL 中提取有效域名。",
    noValidPaths: "无法从 URL 中提取有效 URL 路径。",
    domainsAlreadyBlocked: "所有提取的域名均已在拦截列表中。",
    pathsAlreadyBlocked: "所有提取的 URL 路径均已在拦截列表中。",
    addedDomains: "已将 {{count}} 个新域名添加到拦截列表。",
    addedPaths: "已将 {{count}} 个新 URL 路径添加到拦截列表。",
    addedToInstance: "已将 URL 添加到会话“{{name}}”。",
    addToInstanceFailed: "将 URL 添加到会话失败。",
    createdInstance: "已新建会话“{{name}}”，包含 {{count}} 个 URL。",
    createInstanceFailed: "新建会话失败。"
  },
  validation: {
    patternRequired: "请输入 URL 模板。",
    missingPlaceholder: "模板必须包含 {id} 占位符。",
    invalidNumbers: "起始 ID 和结束 ID 必须为有效数字。",
    startGreaterThanEnd: "起始 ID 必须小于或等于结束 ID。",
    rangeTooLarge: "范围过大（最多支持 10,000 个 URL）。"
  }
} as const
