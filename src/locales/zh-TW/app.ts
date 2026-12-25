export const zhTWApp = {
  brand: "Heta",
  slogan: "分頁助手",
  name: "Heta - 分頁助手",
  description:
    "在單一工作區管理分頁工作階段與網址，依自訂規則開啟、匯出、整理、保護及導向分頁。",
  aboutSubtitle: "分頁助手與工作區整理工具",
  modes: {
    workspace: "工作區",
    activeTab: "目前分頁",
    switchTo: "切換至{{mode}}",
    switchToWorkspaceHint: "切換至工作區（1）",
    switchToActiveTabHint: "切換至目前分頁（2）"
  },
  tabs: {
    "batch-url": "批次",
    extractor: "匯出",
    "block-site": "封鎖",
    redirect: "重導",
    instance: "工作階段",
    profiles: "設定檔",
    "freeze-tab": "凍結",
    "url-editor": "編輯網址"
  },
  toolbar: {
    shortcuts: "鍵盤快速鍵",
    settings: "擴充功能設定",
    about: "關於 Heta"
  },
  donate: {
    title: "贊助專案",
    comingSoon: "連結即將推出",
    buyMeACoffee: "Buy Me a Coffee",
    githubSponsors: "GitHub Sponsors",
    vietqr: "VietQR（越南銀行）",
    authorPage: "作者贊助頁面"
  },
  about: {
    author: "作者：",
    license: "授權條款：",
    linksTitle: "連結與法律資訊",
    sourceCode: "GitHub",
    changelog: "更新紀錄",
    viewChangelog: "檢視更新紀錄",
    permissionsTitle: "權限",
    permissionsOptional: "選用",
    permissionsHosts: "主機存取權限:",
    homePage: "官方首頁",
    terms: "服務條款",
    privacy: "隱私權政策",
    attributionsTitle: "開放原始碼致謝",
    libraryCount: {
      other: "{{count}} 個函式庫"
    }
  },
  shortcuts: {
    title: "鍵盤快速鍵",
    description: "彈出視窗導覽與全域擴充功能熱鍵",
    tabs: {
      popup: "彈出視窗",
      extension: "擴充功能"
    },
    popup: {
      switchWorkspace: {
        title: "切換至工作區",
        description:
          "切換至工作區工具群組（批次、匯出、封鎖、重導、工作階段、設定檔）"
      },
      switchActiveTab: {
        title: "切換至目前分頁",
        description: "切換至目前分頁工具群組（凍結、編輯網址）"
      },
      prevTab: {
        title: "上一個分頁",
        description: "切換至目前模式中的上一個功能分頁"
      },
      nextTab: {
        title: "下一個分頁",
        description: "切換至目前模式中的下一個功能分頁"
      },
      closeDialog: {
        title: "關閉對話框",
        description: "快速關閉開啟中的對話框或彈出層"
      }
    },
    extension: {
      openPopup: {
        title: "開啟 Heta 彈出視窗",
        description: "在任何地方開啟 Heta - 分頁助手彈出視窗"
      },
      toggleFreeze: {
        title: "切換凍結（目前分頁）",
        description: "鎖定或解除目前 http/https 分頁的凍結防護"
      },
      fallbackDescription: "瀏覽器擴充功能指令",
      loading: "正在載入瀏覽器快速鍵...",
      empty: "此瀏覽器尚未註冊任何擴充功能快速鍵。",
      customize: "自訂",
      footerDefault: "請在瀏覽器設定中重新設定全域快速鍵。",
      footerFirefoxManual: "請開啟 about:addons -> 管理擴充功能快速鍵。",
      footerChromiumManual: "請在瀏覽器中開啟 {{url}}。"
    }
  },
  settings: {
    title: "設定",
    description: "外觀、語言與右鍵選單偏好設定",
    appearance: {
      title: "外觀",
      themeLabel: "主題",
      themeDescription: "跟隨系統外觀或指定主題",
      themes: {
        system: "跟隨系統",
        light: "淺色",
        dark: "深色"
      },
      languageLabel: "語言",
      languageDescription: "跟隨瀏覽器語言或手動選擇",
      languageAuto: "自動（{{language}}）"
    },
    contextMenu: {
      title: "右鍵選單",
      modes: {
        cascading: "階層式",
        flat: "展開式",
        hidden: "隱藏"
      },
      linkedInstance: {
        label: "已連結的工作階段",
        description: "新增、推入與彈出分頁操作"
      },
      protectCurrentTab: {
        label: "保護目前分頁",
        description: "凍結、防重導、解除保護"
      },
      openUrl: {
        label: "以保護模式開啟連結",
        description: "於連結與媒體上觸發"
      },
      openSelection: {
        label: "以保護模式開啟選取文字",
        description: "於選取的文字上觸發"
      }
    },
    redirect: {
      title: "重新導向",
      badgeLabel: "重新導向時顯示暫時徽章",
      badgeDescription: "觸發重新導向規則時，在擴充功能圖示上短暫閃爍徽章。"
    },
    diagnostics: {
      title: "診斷",
      urlInfoLabel: "在右鍵選單顯示偵測到的網址資訊",
      urlInfoDescription:
        "在「開啟 Heta 助手」下方新增 2 個資訊項目，顯示偵測到的目標網址與選取網址（最多 {{maxLength}} 字元）。"
    }
  }
} as const
