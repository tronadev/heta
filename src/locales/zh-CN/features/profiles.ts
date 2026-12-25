export const zhCNProfiles = {
  title: "配置文件管理",
  aboutTitle: "关于配置文件管理功能",
  header: {
    exportAllAria: "将全部配置文件导出为 JSON",
    exportEmptyTitle: "暂无可导出的配置文件",
    importTitle: "从 JSON 导入配置文件"
  },
  capsule: {
    profiles: {
      other: "{{count}} 个配置文件"
    }
  },
  card: {
    scopeCount: {
      other: "{{count}} 个范围"
    },
    includedScopesTitle: "包含的范围：\n{{items}}",
    noScopesTitle: "未包含任何范围",
    saveAria: "将当前状态保存到 {{name}}",
    saveTitle: "将当前工作区保存到此配置文件",
    reapplyAria: "重新应用当前配置文件 {{name}}",
    loadAria: "加载配置文件 {{name}}",
    reapplyTitle: "当前活动配置文件（点击重新应用）",
    loadTitle: "加载 / 启用此配置文件",
    moreOptionsAria: "{{name}} 的更多选项"
  },
  scopes: {
    batchUrl: {
      label: "批量链接",
      description: "批量链接",
      summaryUrls: "批量链接（{{count}} 个 URL）",
      summaryPattern: "批量链接（模板）"
    },
    extractor: {
      label: "URL 导出",
      description: "URL 导出"
    },
    blockSite: {
      label: "网站拦截",
      description: "网站拦截"
    },
    redirect: {
      label: "重定向规则",
      description: "重定向规则"
    },
    instances: {
      label: "会话",
      description: "会话（已保存的工作区与标签页）"
    },
    summaryCount: "{{label}}（{{count}}）",
    summaryEmpty: "{{label}}（空 — 将清空当前数据）"
  },
  empty: {
    title: "暂无可用配置文件",
    descriptionPrefix: "点击 ",
    createHighlight: "+ 新建",
    orText: " 或 ",
    importHighlight: "导入",
    descriptionSuffix: " 开始使用。"
  },
  formDialog: {
    createTitle: "新建配置文件",
    editTitle: "编辑配置文件",
    createDescription: "按选定范围保存您的扩展配置文件",
    editDescription: "更新配置文件详情和包含范围",
    nameLabel: "配置文件名称",
    namePlaceholder: "例如：工作环境、开发配置文件、购物清单",
    descriptionLabel: "描述",
    optionalLabel: "（可选）",
    descriptionPlaceholder: "关于此配置文件的备注或说明...",
    includedScopesLabel: "包含的范围",
    editScopesHint:
      "取消勾选的范围将被移除；新勾选的范围会保存当前工作区数据；未变更的范围保留原有快照。",
    createButton: "新建配置文件",
    invalidName: "无效的配置文件名称。",
    selectAtLeastOneScope: "请至少选择一个要包含在此配置文件中的范围。",
    createFailed: "新建配置文件失败。",
    updateFailed: "更新配置文件失败。"
  },
  infoDialog: {
    title: "配置文件管理功能",
    description: "保存、加载并切换自定义扩展配置文件",
    useful1: "将当前扩展状态保存为可复用的配置文件",
    useful2: "在工作、学习或研究等不同配置文件间快速切换",
    useful3: "通过 JSON 导入导出备份和恢复扩展数据",
    useful4: "自定义需要保存的范围（批量、导出、拦截、重定向、会话）",
    step1: "点击 + 新建 按选定范围创建一个新配置文件",
    step2: "点击任意配置文件卡片上的“保存”按钮，用当前工作区更新其快照",
    step3: "点击“加载”按钮仅应用该配置文件包含的范围，不覆盖未选中的部分",
    step4: "使用选项菜单（...）编辑详情/范围、导出或删除",
    feature1: "精细的范围选择：批量 URL、导出、网站拦截、重定向、会话",
    feature2: "支持以标准 JSON 备份文件导入和导出配置文件",
    feature3: "直观显示当前活动配置文件并支持一键同步",
    feature4: "自动记录所有修改的时间戳"
  },
  confirm: {
    saveTitle: "更新配置文件“{{name}}”？",
    saveDescription: "是否用当前工作区状态覆盖 {{scopes}} 的已保存快照？",
    saveConfirm: "保存快照",
    loadTitle: "加载配置文件“{{name}}”？",
    loadDescription:
      "这将替换当前工作区中的以下范围：{{scopes}}。未选择的范围将保持不变。",
    loadConfirm: "加载配置文件",
    deleteTitle: "删除配置文件“{{name}}”？",
    deleteDescription: "确定要删除配置文件“{{name}}”吗？此操作无法撤销。",
    deleteConfirm: "删除配置文件"
  },
  toasts: {
    imported: "已导入 {{count}} 个配置文件。",
    invalidJson: "无效的配置文件 JSON 文件。",
    noProfilesToExport: "暂无可导出的配置文件。"
  },
  validation: {
    nameRequired: "请输入配置文件名称。",
    nameMinLength: "配置文件名称至少需要 2 个字符。",
    nameDuplicate: "配置文件名称已存在。"
  },
  messages: {
    createdAndActivated: "已创建并启用“{{name}}”。",
    notFound: "未找到该配置文件。",
    updated: "已更新配置文件“{{name}}”。",
    snapshotSaveFailed: "更新配置文件快照失败。",
    snapshotSaved: "已将当前工作区保存到“{{name}}”。",
    applyStateFailed: "应用配置文件状态失败。",
    restoreInstancesFailed: "恢复配置文件会话失败。",
    activated: "已启用配置文件“{{name}}”。",
    activateFailed: "启用配置文件失败。",
    deleteFailed: "删除配置文件失败。",
    deleted: "已删除配置文件“{{name}}”。",
    noValidProfilesInJson: "JSON 文件中未找到有效配置文件。",
    importSaveFailed: "保存导入的配置文件失败。"
  },
  importPage: {
    documentTitle: "导入配置文件 - Heta",
    dropzoneAria: "上传 JSON 文件",
    dropzoneHint:
      "点击选择 .json 文件，或将其拖放到此处。支持 v1 和 v2 配置文件导出格式。"
  }
} as const
