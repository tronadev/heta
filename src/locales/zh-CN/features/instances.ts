export const zhCNInstances = {
  title: "会话管理",
  aboutTitle: "关于会话管理功能",
  capsule: {
    instances: {
      other: "{{count}} 个会话"
    },
    tabs: {
      other: "{{count}} 个标签页"
    },
    groups: {
      other: "{{count}} 个分组"
    },
    clickToView: "点击查看",
    empty: "此会话尚未保存任何标签页。",
    untitledGroup: "未命名分组",
    more: "... 还有 {{count}} 个"
  },
  card: {
    linkedTitle: "已关联到浏览器右键菜单",
    recentlySavedTitle: "最近保存",
    recentlyOpenedTitle: "最近打开",
    addTabTitle: "添加当前标签页（保留原标签页）",
    pushTabTitle: "推入当前标签页（添加并关闭浏览器标签页）",
    popTabTitle: "弹出标签页（打开顶部标签页并从会话移除）",
    saveTabsTitle: "将当前窗口的所有标签页和分组保存到此会话",
    openTabsTitle: "打开此会话中的标签页",
    openInBatch: "在批量中打开",
    linkMenu: "关联右键菜单",
    unlinkMenu: "取消关联菜单",
    empty: "空"
  },
  empty: {
    title: "暂无保存的会话",
    descriptionPrefix: "点击 ",
    descriptionHighlight: "+ 新建",
    descriptionSuffix: " 来保存当前工作区快照。"
  },
  formDialog: {
    createTitle: "新建会话",
    editTitle: "编辑会话",
    createDescription: "将工作区标签页保存为可复用的快照",
    editDescription: "更新会话名称、颜色主题和图标",
    nameLabel: "会话名称",
    namePlaceholder: "例如：研究资料、工作项目、日常阅读",
    colorLabel: "颜色标签",
    iconLabel: "图标",
    withCurrentTabs: "同时保存当前打开的标签页与分组",
    createButton: "新建会话",
    invalidName: "无效的会话名称。",
    createFailed: "新建会话失败。",
    updateFailed: "更新会话失败。"
  },
  openDialog: {
    title: "打开“{{name}}”",
    titleFallback: "打开会话",
    description: "选择 {{summary}} 的恢复方式",
    descriptionFallback: "选择打开方式",
    tabGroupsUnsupported: "当前浏览器版本不支持标签页组 API。",
    flattenGroups: {
      other: "将 {{count}} 个已保存的分组扁平合并为一个分组。"
    },
    confirm: "打开标签页",
    modes: {
      append: {
        label: "追加到当前窗口",
        description: "将已保存的标签页添加到当前窗口（保留原有分组）。"
      },
      replace: {
        label: "替换全部",
        description: "替换当前窗口中未固定的标签页（保留固定标签页）。"
      },
      group: {
        label: "新建标签页组",
        description: "将所有标签页打开到一个以会话命名的新分组中。"
      },
      newWindow: {
        label: "新建窗口",
        description: "在新窗口中打开标签页（保留已保存分组）。"
      }
    }
  },
  selectDialog: {
    title: "添加到已有会话",
    description: "选择一个会话以追加 {{count}} 个 URL",
    noInstances: "暂无会话，请先新建一个会话。",
    tabCount: "{{count}} 个标签页"
  },
  preview: {
    title: "会话：{{name}}",
    titleFallback: "标签页",
    description: "“{{name}}”中已保存的标签页",
    instanceFallback: "会话",
    countLabel: "个标签页"
  },
  infoDialog: {
    title: "会话管理功能",
    description: "创建、保存和恢复多个标签页工作区",
    useful1: "整理不同的项目、主题或工作流程",
    useful2: "快速切换不同的标签页组合",
    useful3: "保存和恢复特定的标签页布局",
    useful4: "高效管理多个浏览器会话",
    step1: "点击 + 新建 创建一个新的标签页会话",
    step2: "使用“保存”将当前打开的标签页和标签页组快照存入会话",
    step3:
      "使用“打开”选择恢复方式：追加到当前窗口、替换全部、新建标签页组（合并为一个分组）或新建窗口",
    step4: "随时删除或管理已有会话",
    feature1: "保留标签页组的名称、颜色及折叠状态",
    feature2: "支持颜色标签与自定义图标，便于区分",
    feature3: "直观预览每个会话的标签页与分组数量",
    feature4: "标记最近保存和最近打开的会话",
    feature5: "自动记住上次选择的打开方式"
  },
  confirm: {
    overwriteTitle: "覆盖“{{name}}”？",
    overwriteDescription:
      "这将用当前窗口的标签页和标签页组替换“{{name}}”中已保存的 {{count}} 个标签页。",
    overwriteConfirm: "保存并覆盖",
    deleteTitle: "删除会话“{{name}}”？",
    deleteDescription:
      "这将永久删除此会话及其内部的全部 {{count}} 个已保存标签页。",
    deleteWarning:
      "此工作区会话中保存的全部 {{count}} 个标签页将被永久移除。",
    deleteConfirm: "删除会话",
    openInBatchTitle: "在批量链接中打开？",
    openInBatchDescription:
      "将“{{name}}”中的全部 {{count}} 个 URL 加载到批量链接并切换到批量标签页？",
    openInBatchConfirm: "在批量中打开",
    emptyTitle: "清空“{{name}}”中的标签页？",
    emptyDescription:
      "这将清空此会话中保存的全部 {{count}} 个标签页，会话本身不会被删除。",
    emptyConfirm: "清空会话"
  },
  toasts: {
    noSavedTabs: "会话“{{name}}”中没有已保存的标签页。",
    noTabsForBatch: "“{{name}}”中没有可在批量中打开的标签页。",
    alreadyEmpty: "“{{name}}”已经是空的。",
    updateFailed: "更新会话失败。"
  },
  validation: {
    nameRequired: "请输入会话名称。",
    nameMinLength: "会话名称至少需要 2 个字符。"
  },
  messages: {
    created: "已创建会话“{{name}}”。",
    createFailed: "新建会话失败。",
    noTabsToSave: "没有可保存的标签页。",
    notFound: "未找到该会话。",
    saveFailed: "保存会话失败。",
    savedTabs: "已保存 {{count}} 个标签页。",
    savedTabsWithGroups: "已保存 {{count}} 个标签页（{{groupCount}} 个分组）。",
    noTabs: "此会话中没有标签页。",
    openFailed: "打开标签页失败。",
    openedAppend: "已追加打开 {{count}} 个标签页。",
    openedReplace: "已用 {{count}} 个标签页替换当前工作区。",
    openedGroup: "已在新标签页组中打开 {{count}} 个标签页。",
    openedNewWindow: "已在新窗口中打开 {{count}} 个标签页。",
    noValidActiveTab: "当前没有有效的网页标签页。",
    updateFailed: "更新会话失败。",
    pushedTab: "已将标签页推入“{{name}}”。",
    addedTab: "已将标签页添加到“{{name}}”。",
    noValidUrls: "没有可添加的有效 URL。",
    addedUrls: "已将 {{count}} 个 URL 添加到“{{name}}”。",
    noTabsToPop: "会话中没有可弹出的标签页。",
    poppedTab: "已弹出标签页“{{title}}”。",
    emptyFailed: "清空会话失败。",
    emptiedTabs: "已清空“{{name}}”中的所有标签页。",
    deleteFailed: "删除会话失败。",
    deleted: "已删除会话“{{name}}”。",
    unlinkedMenu: "已取消将“{{name}}”关联到右键菜单。",
    unlinkedMenuGeneric: "已取消会话与右键菜单的关联。",
    linkedMenu: "已将“{{name}}”关联到浏览器右键菜单！",
    linkedMenuGeneric: "已将会话关联到浏览器右键菜单！"
  }
} as const
