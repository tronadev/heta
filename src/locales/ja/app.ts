export const jaApp = {
  brand: "Heta",
  slogan: "タブヘルパー",
  name: "Heta - タブヘルパー",
  description:
    "タブのセッションとURLを一つのワークスペースで管理。独自ルールで開く・出力・整理・保護・転送まで行えます。",
  aboutSubtitle: "タブヘルパー＆ワークスペース整理",
  modes: {
    workspace: "ワークスペース",
    activeTab: "現在のタブ",
    switchTo: "{{mode}}に切り替え",
    switchToWorkspaceHint: "ワークスペースに切り替え (1)",
    switchToActiveTabHint: "現在のタブに切り替え (2)"
  },
  tabs: {
    "batch-url": "一括",
    extractor: "エクスポート",
    "block-site": "ブロック",
    redirect: "リダイレクト",
    instance: "セッション",
    profiles: "プロファイル",
    "freeze-tab": "凍結",
    "url-editor": "URL編集"
  },
  toolbar: {
    shortcuts: "キーボードショートカット",
    settings: "拡張機能の設定",
    about: "Hetaについて"
  },
  donate: {
    title: "開発を支援する",
    comingSoon: "リンク準備中",
    buyMeACoffee: "Buy Me a Coffee",
    githubSponsors: "GitHub Sponsors",
    vietqr: "VietQR (ベトナム銀行)",
    authorPage: "作者の支援ページ"
  },
  about: {
    author: "作者:",
    license: "ライセンス:",
    linksTitle: "リンク・法務情報",
    sourceCode: "GitHub",
    changelog: "変更履歴",
    viewChangelog: "変更履歴を表示",
    permissionsTitle: "権限",
    permissionsOptional: "オプション",
    permissionsHosts: "ホストアクセス:",
    homePage: "ホームページ",
    terms: "利用規約",
    privacy: "プライバシーポリシー",
    attributionsTitle: "オープンソースライセンス",
    libraryCount: {
      other: "{{count}} ライブラリ"
    }
  },
  shortcuts: {
    title: "キーボードショートカット",
    description: "ポップアップ操作とブラウザ全体のホットキー",
    tabs: {
      popup: "ポップアップ",
      extension: "拡張機能"
    },
    popup: {
      switchWorkspace: {
        title: "ワークスペースに切り替え",
        description:
          "ワークスペースツール群（一括、エクスポート、ブロック、リダイレクト、セッション、プロファイル）に切り替え"
      },
      switchActiveTab: {
        title: "現在のタブに切り替え",
        description: "現在のタブ用ツール群（凍結、URL編集）に切り替え"
      },
      prevTab: {
        title: "前のタブ",
        description: "現在のモード内で前のタブに移動"
      },
      nextTab: {
        title: "次のタブ",
        description: "現在のモード内で次のタブに移動"
      },
      closeDialog: {
        title: "ダイアログを閉じる",
        description: "開いているダイアログやモーダルを素早く閉じる"
      }
    },
    extension: {
      openPopup: {
        title: "Hetaポップアップを開く",
        description: "どこからでもHeta - タブヘルパーのポップアップを開く"
      },
      toggleFreeze: {
        title: "凍結を切り替え（現在のタブ）",
        description:
          "現在開いているhttp/httpsタブの凍結保護をオン／オフ切り替え"
      },
      fallbackDescription: "ブラウザ拡張機能コマンド",
      loading: "ショートカットを読み込み中...",
      empty: "このブラウザに登録されたショートカットはありません。",
      customize: "カスタマイズ",
      footerDefault: "グローバルショートカットはブラウザ設定から変更できます。",
      footerFirefoxManual: "about:addons →「拡張機能のショートカットを管理」を開いてください。",
      footerChromiumManual: "ブラウザで {{url}} を開いてください。"
    }
  },
  settings: {
    title: "設定",
    description: "外観・言語・コンテキストメニューの設定",
    appearance: {
      title: "外観",
      themeLabel: "テーマ",
      themeDescription: "システム設定に従うかテーマを固定",
      themes: {
        system: "システム",
        light: "ライト",
        dark: "ダーク"
      },
      languageLabel: "言語",
      languageDescription: "ブラウザ言語に従うか手動で選択",
      languageAuto: "自動 ({{language}})"
    },
    contextMenu: {
      title: "コンテキストメニュー",
      modes: {
        cascading: "階層表示",
        flat: "フラット",
        hidden: "非表示"
      },
      linkedInstance: {
        label: "連携セッション",
        description: "タブの追加・移動・取り出し操作"
      },
      protectCurrentTab: {
        label: "現在のタブを保護",
        description: "凍結、リダイレクト防止、解除"
      },
      openUrl: {
        label: "リンクを保護して開く",
        description: "リンクやメディア上で表示"
      },
      openSelection: {
        label: "選択テキストを保護して開く",
        description: "選択したテキスト上で表示"
      }
    },
    redirect: {
      title: "リダイレクト",
      badgeLabel: "リダイレクト時に一時バッジを表示",
      badgeDescription:
        "リダイレクトルールが実行された際、拡張機能アイコンにバッジを短時間表示します。"
    },
    diagnostics: {
      title: "診断",
      urlInfoLabel: "検出したURL情報をメニューに表示",
      urlInfoDescription:
        "「Hetaヘルパーを開く」の下に、検出した対象URLと選択URLの2項目を表示します（最大 {{maxLength}} 文字）。"
    }
  }
} as const
