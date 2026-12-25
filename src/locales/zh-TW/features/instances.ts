export const zhTWInstances = {
  title: "工作階段管理",
  aboutTitle: "關於工作階段功能",
  capsule: {
    instances: {
      other: "{{count}} 個工作階段"
    },
    tabs: {
      other: "{{count}} 個分頁"
    },
    groups: {
      other: "{{count}} 個群組"
    },
    clickToView: "點擊檢視",
    empty: "此工作階段未儲存任何分頁。",
    untitledGroup: "未命名群組",
    more: "... 還有 {{count}} 個"
  },
  card: {
    linkedTitle: "已連結至瀏覽器右鍵選單",
    recentlySavedTitle: "最近儲存",
    recentlyOpenedTitle: "最近開啟",
    addTabTitle: "新增目前分頁（保留分頁開啟）",
    pushTabTitle: "推入目前分頁（新增並關閉瀏覽器分頁）",
    popTabTitle: "彈出分頁（開啟頂端分頁並從工作階段移除）",
    saveTabsTitle: "將目前視窗的所有分頁與群組儲存至此工作階段",
    openTabsTitle: "開啟此工作階段的分頁",
    openInBatch: "在批次中開啟",
    linkMenu: "連結至右鍵選單",
    unlinkMenu: "取消連結選單",
    empty: "空的"
  },
  empty: {
    title: "尚無已儲存的工作階段",
    descriptionPrefix: "點擊 ",
    descriptionHighlight: "+ 建立",
    descriptionSuffix: " 為目前工作區建立快照。"
  },
  formDialog: {
    createTitle: "建立新工作階段",
    editTitle: "編輯工作階段",
    createDescription: "將工作區分頁儲存為可重複使用的快照",
    editDescription: "更新工作階段名稱、顏色標籤與圖示",
    nameLabel: "工作階段名稱",
    namePlaceholder: "例如：研究資料、工作專案、每日閱讀",
    colorLabel: "顏色標籤",
    iconLabel: "圖示",
    withCurrentTabs: "包含目前開啟的分頁與群組",
    createButton: "建立工作階段",
    invalidName: "無效的工作階段名稱。",
    createFailed: "建立工作階段失敗。",
    updateFailed: "更新工作階段失敗。"
  },
  openDialog: {
    title: "開啟「{{name}}」",
    titleFallback: "開啟工作階段",
    description: "選擇如何還原{{summary}}",
    descriptionFallback: "選擇開啟模式",
    tabGroupsUnsupported: "此瀏覽器版本不支援 Tab Groups API。",
    flattenGroups: {
      other: "將 {{count}} 個已儲存的群組扁平合併為單一群組。"
    },
    confirm: "開啟分頁",
    modes: {
      append: {
        label: "附加至目前視窗",
        description: "將已儲存的分頁加入目前視窗（保留群組）。"
      },
      replace: {
        label: "全部取代",
        description: "取代目前視窗中未釘選的分頁（保留已釘選分頁）。"
      },
      group: {
        label: "新建分頁群組",
        description: "將所有分頁開啟於以工作階段命名的新群組中。"
      },
      newWindow: {
        label: "新視窗",
        description: "在新視窗中開啟分頁（保留已儲存的群組）。"
      }
    }
  },
  selectDialog: {
    title: "加入現有工作階段",
    description: "選擇要附加 {{count}} 個網址的工作階段",
    noInstances: "找不到工作階段，請先建立一個新的工作階段。",
    tabCount: "{{count}} 個分頁"
  },
  preview: {
    title: "工作階段：{{name}}",
    titleFallback: "分頁",
    description: "「{{name}}」中儲存的分頁",
    instanceFallback: "工作階段",
    countLabel: "分頁"
  },
  infoDialog: {
    title: "工作階段管理功能",
    description: "建立、儲存並還原多個分頁工作區",
    useful1: "整理不同的專案、主題或工作流程",
    useful2: "快速在不同組分頁之間切換",
    useful3: "儲存並還原特定的分頁配置",
    useful4: "有效率地管理多個瀏覽器工作階段",
    step1: "點擊「+ 建立」新增工作階段",
    step2: "使用「儲存」將目前開啟的分頁與群組建立快照至工作階段",
    step3:
      "使用「開啟」透過附加至目前視窗、全部取代、新建分頁群組（合併為單一群組）或新視窗還原",
    step4: "隨時刪除或管理您的工作階段",
    feature1: "保留分頁群組的標題、顏色與收合狀態",
    feature2: "顏色標籤與自訂圖示，方便快速辨識",
    feature3: "預覽每個工作階段的分頁與群組數量",
    feature4: "標示最近儲存與最近開啟的工作階段徽章",
    feature5: "自動記住您上次選擇的開啟模式"
  },
  confirm: {
    overwriteTitle: "要覆寫「{{name}}」嗎？",
    overwriteDescription:
      "這將以目前視窗的分頁與群組取代「{{name}}」中所有 {{count}} 個已儲存的分頁。",
    overwriteConfirm: "儲存並覆寫",
    deleteTitle: "要刪除工作階段「{{name}}」嗎？",
    deleteDescription:
      "這將永久刪除此工作階段及其內部所有 {{count}} 個已儲存的分頁。",
    deleteWarning: "此工作階段中所有 {{count}} 個已儲存的分頁都將被永久移除。",
    deleteConfirm: "刪除工作階段",
    openInBatchTitle: "要在批次連結中開啟嗎？",
    openInBatchDescription:
      "將「{{name}}」中的所有 {{count}} 個網址載入批次連結並切換至「批次」分頁？",
    openInBatchConfirm: "在批次中開啟",
    emptyTitle: "要清空「{{name}}」中的分頁嗎？",
    emptyDescription:
      "這將清除此工作階段中所有 {{count}} 個已儲存的分頁，但不會刪除工作階段本身。",
    emptyConfirm: "清空工作階段"
  },
  toasts: {
    noSavedTabs: "工作階段「{{name}}」沒有已儲存的分頁。",
    noTabsForBatch: "「{{name}}」沒有可在批次中開啟的分頁。",
    alreadyEmpty: "「{{name}}」已經是空的。",
    updateFailed: "更新工作階段失敗。"
  },
  validation: {
    nameRequired: "請輸入工作階段名稱。",
    nameMinLength: "工作階段名稱至少需要 2 個字元。"
  },
  messages: {
    created: "已建立工作階段「{{name}}」。",
    createFailed: "建立工作階段失敗。",
    noTabsToSave: "沒有可儲存的分頁。",
    notFound: "找不到工作階段。",
    saveFailed: "儲存工作階段失敗。",
    savedTabs: "已儲存 {{count}} 個分頁。",
    savedTabsWithGroups: "已儲存 {{count}} 個分頁（{{groupCount}} 個群組）。",
    noTabs: "此工作階段沒有任何分頁。",
    openFailed: "開啟分頁失敗。",
    openedAppend: "已附加開啟 {{count}} 個分頁。",
    openedReplace: "已用 {{count}} 個分頁取代目前工作區。",
    openedGroup: "已在新分頁群組中開啟 {{count}} 個分頁。",
    openedNewWindow: "已在新視窗中開啟 {{count}} 個分頁。",
    noValidActiveTab: "目前沒有有效的網頁分頁。",
    updateFailed: "更新工作階段失敗。",
    pushedTab: "已將分頁推入「{{name}}」。",
    addedTab: "已將分頁加入「{{name}}」。",
    noValidUrls: "沒有可加入的有效網址。",
    addedUrls: "已將 {{count}} 個網址加入「{{name}}」。",
    noTabsToPop: "工作階段中沒有可彈出的分頁。",
    poppedTab: "已彈出分頁「{{title}}」。",
    emptyFailed: "清空工作階段失敗。",
    emptiedTabs: "已清空「{{name}}」中的所有分頁。",
    deleteFailed: "刪除工作階段失敗。",
    deleted: "已刪除工作階段「{{name}}」。",
    unlinkedMenu: "已取消將「{{name}}」連結至右鍵選單。",
    unlinkedMenuGeneric: "已取消工作階段與右鍵選單的連結。",
    linkedMenu: "已將「{{name}}」連結至瀏覽器右鍵選單！",
    linkedMenuGeneric: "已將工作階段連結至瀏覽器右鍵選單！"
  }
} as const
