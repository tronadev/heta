export const zhCNBlockSite = {
  title: "网站拦截管理",
  aboutTitle: "关于网站拦截功能",
  addBar: {
    placeholder: "输入要拦截的域名或 URL（如 example.com 或 site.com/path）",
    bulkTitle: "添加多个域名或 URL（批量添加）",
    blockDomain: "拦截域名",
    blockDomainDesc: "拦截整个域名（*.site.com）",
    blockUrlPath: "拦截 URL 路径",
    blockUrlPathDesc: "仅拦截路径（忽略查询参数）"
  },
  sort: {
    name: "名称",
    date: "修改日期",
    status: "状态"
  },
  item: {
    selectAria: "选择 {{domain}}",
    saveEdit: "保存修改",
    cancelEdit: "取消编辑",
    disableTitle: "禁用此域名的拦截",
    enableTitle: "启用此域名的拦截",
    editTitle: "编辑域名",
    removeTitle: "移除域名"
  },
  empty: {
    title: "暂无拦截域名",
    description: "在上方添加域名即可开始。",
    noMatchTitle: "无匹配域名",
    noMatchDescription: "没有域名符合当前状态筛选条件。"
  },
  bulkDialog: {
    title: "批量添加域名 / URL",
    description: "粘贴多个域名或 URL 路径（每行一个）",
    label: "域名与 URL 模式列表",
    hint: "重复或无效的条目将自动提示。",
    confirm: "添加域名",
    confirmTitle: "添加域名（Ctrl+Enter）"
  },
  infoDialog: {
    title: "网站拦截功能",
    description: "在浏览器范围内阻止访问指定域名",
    useful1: "拦截广告和追踪域名",
    useful2: "屏蔽容易分心的网站",
    useful3: "营造专注的浏览环境",
    useful4: "拦截恶意或不需要的网站",
    step1: "使用上方输入框将域名添加到拦截列表",
    step2: "更改会自动应用到浏览器拦截规则",
    step3: "浏览器将主动阻止与这些域名的连接",
    step4: "请求和响应均会被拦截",
    feature1: "拦截主域名及所有子域名（如 example.com 会拦截 www.example.com）",
    feature2: "拦截所有资源类型（页面、脚本、图片等）",
    feature3: "支持编辑、启停或移除列表中的域名",
    feature4: "支持批量选择和管理多个域名"
  },
  confirm: {
    removeTitle: "移除已拦截的域名？",
    removeDescription: "确定要解除拦截并移除“{{domain}}”吗？",
    disableSelectedTitle: "禁用所选的 {{count}} 个域名？",
    disableSelectedDescription:
      "这将暂停所选的 {{count}} 个当前已启用域名的拦截。",
    enableSelectedTitle: "启用所选的 {{count}} 个域名？",
    enableSelectedDescription:
      "这将重新启用所选的 {{count}} 个已暂停域名的拦截。",
    deleteSelectedTitle: "移除所选的 {{count}} 个域名？",
    deleteSelectedDescription:
      "这将从拦截列表中移除所选的 {{count}} 个域名并恢复正常访问。"
  },
  toasts: {
    invalidPattern: "无效的域名或 URL 模式。",
    invalidDomain: "无效的域名。",
    invalidActiveTab: "当前标签页不是有效的 HTTP URL。",
    extractDomainFailed: "从当前标签页提取域名失败。",
    extractPathFailed: "从当前标签页提取 URL 路径失败。",
    blockedDomain: "已拦截域名“{{domain}}”。",
    blockedPath: "已拦截 URL 路径“{{path}}”。",
    noValidDomains: "未提供有效域名。",
    bulkAddedAll: {
      other: "已拦截 {{count}} 个域名。"
    },
    bulkAddedPartial: {
      other: "已拦截 {{count}} 个 · {{skipped}}。"
    },
    bulkAddedNone: "未拦截任何域名：{{skipped}}。"
  },
  validation: {
    empty: "输入不能为空。",
    invalidHost: "URL 模式中的域名/主机无效。",
    minSegments: "域名至少需包含两段（如 example.com）。",
    invalidFormat: "域名格式无效。",
    duplicate: "该域名或模式已被拦截。"
  }
} as const
