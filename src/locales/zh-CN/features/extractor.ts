export const zhCNExtractor = {
  title: "导出",
  capsule: {
    selected: "已选 {{count}} 项",
    visible: {
      other: "{{count}} 个可见标签页"
    }
  },
  toolbar: {
    selectAllVisible: "全选可见项",
    refreshTabs: "刷新标签页",
    filterPlaceholder: "筛选 URL..."
  },
  untitled: "无标题",
  empty: {
    title: "未找到标签页",
    noMatch: "未找到匹配“{{query}}”的标签页",
    noTabs: "当前窗口中没有标签页。"
  },
  footer: {
    formatLabel: "格式：",
    editFormat: "编辑格式",
    rowCount: {
      other: "{{count}} 行"
    }
  },
  preview: {
    title: "提取结果预览",
    description: "根据当前模板格式化的标签页记录",
    countLabel: "行"
  },
  formatDialog: {
    title: "导出格式模板",
    description: "自定义提取标签页记录的输出格式",
    templateLabel: "格式模板",
    templatePlaceholder: "<id>. <name> - <url>",
    insertParamsLabel: "插入参数",
    insertParamTitle: "点击插入 {{param}}",
    livePreviewLabel: "实时预览（前 2 项）",
    previewPlaceholder: "输入有效的格式模板以查看预览",
    saveTemplate: "保存模板",
    saveTemplateTitle: "保存模板（Ctrl+Enter）",
    invalidTemplate: "模板无效。",
    params: {
      id: "序号（1, 2, 3...）",
      idp: "补零序号（01, 02, 03...）",
      url: "标签页完整 URL",
      urlo: "源地址（协议://主机:端口）",
      urlp: "URL 路径（源地址 + 路径）",
      name: "页面标题"
    }
  },
  validation: {
    empty: "模板不能为空。",
    unsupportedParams: "不支持的参数：{{params}}"
  }
} as const
