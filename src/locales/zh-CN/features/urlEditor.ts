export const zhCNUrlEditor = {
  title: "URL 编辑器",
  aboutTitle: "关于 URL 编辑器功能",
  capsule: {
    params: {
      other: "{{count}} 个查询参数"
    }
  },
  header: {
    clean: "清理",
    cleanCount: "清理（{{count}}）",
    cleanTooltip: "清理 URL — {{actions}}{{rules}}",
    unwrapAction: "解包 {{rule}}",
    cleanPathAction: "清理追踪路径",
    removeParamsAction: {
      other: "移除 {{count}} 个追踪参数"
    },
    reloadTitle: "从当前标签页重新加载 URL",
    reloadedTitle: "已重新加载 URL"
  },
  form: {
    currentUrl: "当前 URL",
    currentUrlPlaceholder: "https://example.com/path?query=1#section",
    scheme: "协议",
    schemePlaceholder: "https",
    host: "主机",
    hostPlaceholder: "example.com",
    port: "端口",
    portPlaceholder: "443",
    path: "路径",
    pathPlaceholder: "/path/to/resource",
    fragment: "锚点",
    fragmentPlaceholder: "section-name"
  },
  queryParams: {
    title: "查询参数",
    clearAll: "全部清空",
    clearAllTitle: "清空所有查询参数",
    addParameter: "添加参数",
    keyPlaceholder: "键",
    valuePlaceholder: "值",
    keyAria: "参数 {{index}} 的键",
    valueAria: "参数 {{index}} 的值",
    removeAria: "移除参数 {{name}}",
    removeTitle: "移除参数",
    empty: "暂无查询参数，点击“添加参数”以新增。"
  },
  preview: {
    title: "预览",
    unpin: "取消固定",
    pinToBottom: "固定到底部",
    unpinTitle: "取消将预览固定在底部",
    pinTitle: "将预览固定在底部",
    empty: "暂无预览内容"
  },
  footer: {
    copyPreview: "复制预览",
    applyToTab: "应用到标签页",
    applyTitle: "应用到当前标签页（Ctrl+Enter）"
  },
  infoDialog: {
    title: "URL 编辑器功能",
    description: "拆解 URL、清理追踪参数、编辑各组成部分并重新构建",
    useful1: "协议 — 传输协议（https、http）",
    useful2: "主机 — 域名或 IP 地址（example.com）",
    useful3: "端口 — 可选端口号（如 443、8080）",
    useful4: "路径 — 资源路径（如 /app/dashboard）",
    useful5: "查询参数 — 可动态增删改的键值对",
    useful6: "锚点 — # 号后的页面定位片段",
    step1: "在“当前 URL”中输入或粘贴完整 URL，或直接修改下方各个组成部分",
    step2: "检测到追踪参数或重定向包装时，点击顶部“清理”按钮将其移除",
    step3: "添加、删除或编辑单个查询参数（键与值）",
    step4: "按 Ctrl + Enter（或 Cmd + Enter）立即应用到当前标签页",
    step5: "点击“复制预览”将构建好的 URL 复制到剪贴板",
    feature1: "打开时自动检测并加载当前标签页 URL",
    feature2: "将当前 URL 实时解析为可编辑字段并即时预览",
    feature3:
      "支持通用追踪参数及热门站点（Google、YouTube、Amazon、Shopee、Facebook、X、TikTok、Reddit 等）的智能清理",
    feature4: "向受保护标签页应用新 URL 时自动与冻结模式联动",
    feature5: "底部固定操作栏，支持一键复制与标签页跳转"
  },
  confirm: {
    clearTitle: "清空所有参数？",
    clearDescription: {
      other: "确定移除全部 {{count}} 个查询参数吗？此操作无法撤销。"
    },
    clearConfirm: "全部清空"
  },
  toasts: {
    noActiveTabReload: "当前标签页没有可重新加载的 URL。",
    cleaned: "已清理 URL：{{details}}。",
    cleanedUnwrap: "已解包 {{rule}}",
    cleanedPath: "已清理路径",
    cleanedParams: {
      other: "已移除 {{count}} 个追踪参数"
    },
    pinSaveFailed: "保存预览固定偏好设置失败。",
    copyFailed: "复制 URL 失败。"
  },
  validation: {
    invalidCurrentUrl: "请输入包含协议的完整有效 URL（例如：https://example.com）。",
    decomposeFailed: "无法将当前标签页 URL 拆解为标准组成部分。",
    invalidScheme: "协议必须以字母开头，并仅使用有效的 URL 字符。",
    blockedScheme: "出于安全原因，协议“{{scheme}}:”已被阻止。",
    hostRequired: "主机不能为空。",
    invalidHostChars: "主机不能包含空格、斜杠或协议前缀。",
    portNotSupported: "“{{scheme}}:”URL 不支持端口号。",
    invalidPortRange: "端口必须是 1 到 65535 之间的数字。",
    invalidSyntax: "主机或 URL 语法无效。",
    enterValidUrl: "请输入要应用的有效 URL。"
  },
  messages: {
    invalidUrl: "请输入有效的 URL。",
    noActiveTab: "当前没有可用的标签页。",
    unlockBeforeNonHttp: "在跳转到非 HTTP URL 之前，请先解锁此标签页的冻结保护。",
    updateFreezeFailed: "更新冻结保护 URL 失败。",
    appliedAndUpdatedFreeze: "已应用并更新冻结保护 URL。",
    applyFailed: "将 URL 应用到当前标签页失败。",
    applied: "已应用到当前标签页。"
  }
} as const
