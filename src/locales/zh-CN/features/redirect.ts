export const zhCNRedirect = {
  title: "重定向管理",
  aboutTitle: "关于重定向功能",
  addBar: {
    fromPlaceholder: "源模式（如 *.ads.com）",
    toPlaceholder: "目标 URL（如 google.com）",
    preservePathAria: "保留路径与查询参数",
    preservePathOn: "保留路径、查询参数与锚点：开",
    preservePathOff: "保留路径、查询参数与锚点：关",
    bulkTitle: "添加多条重定向规则（批量添加）"
  },
  sort: {
    source: "源 URL",
    target: "目标 URL",
    date: "修改日期",
    status: "状态"
  },
  item: {
    fromPlaceholder: "源模式",
    toPlaceholder: "目标 URL",
    selectAria: "选择 {{url}}",
    keepPathBadge: "保留路径",
    preservePathOnAria: "为 {{url}} 关闭保留路径",
    preservePathOffAria: "为 {{url}} 开启保留路径",
    preservePathOnTitle: "保留路径、查询参数与锚点：开（点击关闭）",
    preservePathOffTitle: "保留路径、查询参数与锚点：关（点击开启）",
    saveEdit: "保存修改",
    cancelEdit: "取消编辑",
    disableTitle: "禁用此重定向规则",
    enableTitle: "启用此重定向规则",
    editTitle: "编辑规则",
    removeTitle: "移除规则"
  },
  empty: {
    title: "暂无重定向规则",
    description: "在上方添加重定向模式即可开始。",
    noMatchTitle: "无匹配的重定向规则",
    noMatchDescription: "没有重定向规则符合当前状态筛选条件。"
  },
  bulkDialog: {
    title: "批量添加重定向规则",
    description: "每行输入一条规则（源 URL 与目标 URL 之间用空格分隔）",
    label: "规则列表（fromUrl toUrl）",
    hint: "提示：未包含 http:// 或 https:// 的目标 URL 将自动补全 https://。",
    keepPath: "保留路径与查询参数",
    confirm: "添加规则",
    confirmTitle: "添加规则（Ctrl+Enter）"
  },
  infoDialog: {
    title: "重定向管理功能",
    description: "自动将匹配的源 URL 请求重定向到目标地址",
    useful1: "将旧域名重定向到新地址",
    useful2: "将广告或追踪器重定向到空白页",
    useful3: "为常用页面创建自定义短链接",
    useful4: "将追踪链接重定向到更注重隐私的替代页面",
    step1: "输入源 URL 模式（支持 * 通配符）",
    step2: "输入目标 URL（若省略协议将自动添加 https://）",
    step3: "点击 + 添加或按 Enter 键",
    step4: "更改会自动同步到浏览器网络规则",
    feature1: "支持通配符模式（*.example.com 或 example.com）",
    feature2: "支持一次性批量添加多条重定向规则",
    feature3: "支持行内编辑及单条规则启停切换",
    feature4: "与 Declarative Net Request 实时自动同步"
  },
  confirm: {
    removeTitle: "移除重定向规则？",
    removeDescription:
      "确定要移除从“{{fromUrl}}”到“{{toUrl}}”的重定向规则吗？",
    disableSelectedTitle: "禁用所选的 {{count}} 条重定向规则？",
    disableSelectedDescription:
      "这将暂停所选的 {{count}} 条当前已启用规则的重定向。",
    enableSelectedTitle: "启用所选的 {{count}} 条重定向规则？",
    enableSelectedDescription:
      "这将重新启用所选的 {{count}} 条已暂停规则的重定向。",
    deleteSelectedTitle: "移除所选的 {{count}} 条重定向规则？",
    deleteSelectedDescription:
      "这将从设置中移除所选的 {{count}} 条重定向规则。"
  },
  toasts: {
    emptySource: "源 URL 不能为空。",
    emptyTarget: "目标 URL 不能为空。",
    invalidRule: "无效的规则。",
    noValidRules: "未提供有效的重定向规则。",
    bulkAddedAll: {
      other: "已添加 {{count}} 条重定向规则。"
    },
    bulkAddedPartial: {
      other: "已添加 {{count}} 条 · {{skipped}}。"
    },
    bulkAddedNone: "未添加任何重定向规则：{{skipped}}。"
  },
  validation: {
    emptySource: "源 URL 不能为空。",
    emptyTarget: "目标 URL 不能为空。",
    minSegments: "源 URL 模式至少需包含两段。",
    invalidSourceFormat: "源 URL 模式格式无效。",
    invalidTargetUrl: "目标 URL 无效。",
    duplicate: "该重定向规则已存在。"
  }
} as const
