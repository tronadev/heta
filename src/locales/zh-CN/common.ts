export const zhCNCommon = {
  actions: {
    add: "添加",
    addMultiple: "批量添加",
    apply: "应用",
    back: "返回",
    cancel: "取消",
    clear: "清空",
    clearAll: "全部清空",
    close: "关闭",
    confirm: "确认",
    continue: "继续",
    copy: "复制",
    copyAll: "复制全部",
    copied: "已复制！",
    copiedUrl: "已复制 URL",
    create: "新建",
    delete: "删除",
    deleteSelected: "删除所选",
    deleteSelectedConfirm: "删除所选",
    disableSelected: "禁用所选",
    disableSelectedConfirm: "禁用所选",
    download: "下载",
    edit: "编辑",
    enableSelected: "启用所选",
    enableSelectedConfirm: "启用所选",
    export: "导出",
    import: "导入",
    load: "加载",
    moreOptions: "更多选项",
    open: "打开",
    refresh: "刷新",
    remove: "移除",
    reset: "重置",
    resetFilter: "重置筛选",
    save: "保存",
    saveChanges: "保存更改",
    selectAll: "全选",
    show: "显示",
    unpin: "取消固定"
  },
  states: {
    adding: "正在添加...",
    creating: "正在创建...",
    loading: "正在加载...",
    opening: "正在打开...",
    saving: "正在保存...",
    modifiedAt: "修改时间：{{date}}",
    none: "（无）"
  },
  bulk: {
    actions: "批量操作",
    actionsCount: "批量操作（{{count}}）",
    selectAll: "全选",
    clearSelection: "取消选择",
    invertSelection: "反选",
    duplicates: {
      other: "{{count}} 个重复项"
    },
    invalid: "{{count}} 个无效项",
    addedAll: "{{action}} {{count}} 个{{entity}}。",
    addedPartial: "{{action}} {{count}} 个 · {{skipped}}。",
    addedNone: "未添加{{entity}}：{{skipped}}。"
  },
  sortFilter: {
    label: "排序与筛选",
    sortBy: "排序方式",
    status: "状态",
    reset: "重置",
    asc: "升序",
    desc: "降序",
    all: "全部",
    active: "已启用",
    disabled: "已禁用",
    paused: "已暂停",
    oldest: "最早",
    newest: "最新",
    aToZ: "A–Z",
    zToA: "Z–A"
  },
  modal: {
    close: "关闭",
    closeWithKey: "关闭（`）",
    closeWithKeys: "关闭（` 或 Esc）"
  },
  dialog: {
    usefulFor: "适用场景：",
    howToUse: "使用方法：",
    features: "功能特点：",
    keyFeatures: "核心功能："
  },
  counts: {
    selected: "已选 {{count}} 项",
    active: "已启用 {{count}} 项",
    total: "共 {{count}} 项"
  },
  preview: {
    noItems: "暂无可显示的项目。"
  }
} as const
