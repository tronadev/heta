export const zhCNApp = {
  brand: "Heta",
  slogan: "标签页助手",
  name: "Heta - 标签页助手",
  description:
    "在单一工作区管理标签页会话与 URL，按自定义规则打开、导出、整理、保护和路由标签页。",
  aboutSubtitle: "标签页助手与工作区管理工具",
  modes: {
    workspace: "工作区",
    activeTab: "当前标签页",
    switchTo: "切换到{{mode}}",
    switchToWorkspaceHint: "切换到工作区（1）",
    switchToActiveTabHint: "切换到当前标签页（2）"
  },
  tabs: {
    "batch-url": "批量",
    extractor: "导出",
    "block-site": "拦截",
    redirect: "重定向",
    instance: "会话",
    profiles: "配置文件",
    "freeze-tab": "冻结",
    "url-editor": "编辑 URL"
  },
  toolbar: {
    shortcuts: "快捷键",
    settings: "扩展设置",
    about: "关于 Heta"
  },
  donate: {
    title: "支持本项目",
    comingSoon: "链接即将上线",
    buyMeACoffee: "Buy Me a Coffee",
    githubSponsors: "GitHub Sponsors",
    vietqr: "VietQR（越南银行）",
    authorPage: "作者赞助页面"
  },
  about: {
    author: "作者：",
    license: "许可证：",
    linksTitle: "链接与法律信息",
    sourceCode: "GitHub",
    changelog: "更新日志",
    viewChangelog: "查看更新日志",
    permissionsTitle: "权限",
    permissionsOptional: "可选",
    permissionsHosts: "主机访问权限:",
    homePage: "主页",
    terms: "服务条款",
    privacy: "隐私政策",
    attributionsTitle: "开源组件致谢",
    libraryCount: {
      other: "{{count}} 个开源库"
    }
  },
  shortcuts: {
    title: "快捷键",
    description: "弹窗内导航与扩展全局快捷键",
    tabs: {
      popup: "弹窗",
      extension: "扩展"
    },
    popup: {
      switchWorkspace: {
        title: "切换到工作区",
        description:
          "切换到工作区工具组（批量、导出、拦截、重定向、会话、配置文件）"
      },
      switchActiveTab: {
        title: "切换到当前标签页",
        description: "切换到当前标签页工具组（冻结、编辑 URL）"
      },
      prevTab: {
        title: "上一个标签页",
        description: "切换到当前模式下的上一个功能标签页"
      },
      nextTab: {
        title: "下一个标签页",
        description: "切换到当前模式下的下一个功能标签页"
      },
      closeDialog: {
        title: "关闭对话框",
        description: "快速关闭已打开的对话框或弹窗"
      }
    },
    extension: {
      openPopup: {
        title: "打开 Heta 弹窗",
        description: "随时打开 Heta - 标签页助手弹窗"
      },
      toggleFreeze: {
        title: "切换冻结保护（当前标签页）",
        description: "开启或关闭当前活动 http/https 标签页的冻结保护"
      },
      fallbackDescription: "浏览器扩展命令",
      loading: "正在加载浏览器快捷键...",
      empty: "此浏览器尚未注册扩展快捷键。",
      customize: "自定义",
      footerDefault: "请在浏览器设置中重新分配全局快捷键。",
      footerFirefoxManual: "请打开 about:addons -> 管理扩展快捷键。",
      footerChromiumManual: "请在浏览器中打开 {{url}}。"
    }
  },
  settings: {
    title: "设置",
    description: "外观、语言与右键菜单偏好设置",
    appearance: {
      title: "外观",
      themeLabel: "主题",
      themeDescription: "跟随系统外观或强制指定主题",
      themes: {
        system: "跟随系统",
        light: "浅色",
        dark: "深色"
      },
      languageLabel: "语言",
      languageDescription: "跟随浏览器语言或手动选择",
      languageAuto: "自动（{{language}}）"
    },
    contextMenu: {
      title: "右键菜单",
      modes: {
        cascading: "级联",
        flat: "平铺",
        hidden: "隐藏"
      },
      linkedInstance: {
        label: "关联会话",
        description: "添加、推入和弹出标签页操作"
      },
      protectCurrentTab: {
        label: "保护当前标签页",
        description: "冻结、防重定向、解除保护"
      },
      openUrl: {
        label: "受保护打开链接",
        description: "在链接和媒体元素上显示"
      },
      openSelection: {
        label: "受保护打开选中文本",
        description: "在选中的文本上显示"
      }
    },
    redirect: {
      title: "重定向",
      badgeLabel: "重定向时显示临时角标",
      badgeDescription: "触发重定向规则时，在扩展图标上短暂闪烁角标。"
    },
    diagnostics: {
      title: "诊断",
      urlInfoLabel: "在右键菜单中显示检测到的 URL 信息",
      urlInfoDescription:
        "在“打开 Heta 助手”下方添加 2 项信息，用于显示检测到的目标和选中的 URL（最多 {{maxLength}} 个字符）。"
    }
  }
} as const
