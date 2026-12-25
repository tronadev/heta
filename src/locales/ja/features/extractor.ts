export const jaExtractor = {
  title: "エクスポート",
  capsule: {
    selected: "{{count}} 件選択",
    visible: {
      other: "表示中 {{count}} タブ"
    }
  },
  toolbar: {
    selectAllVisible: "表示中のタブをすべて選択",
    refreshTabs: "タブ一覧を更新",
    filterPlaceholder: "URLで絞り込み..."
  },
  untitled: "無題",
  empty: {
    title: "タブが見つかりません",
    noMatch: "「{{query}}」に一致するタブはありません",
    noTabs: "現在のウィンドウにタブがありません。"
  },
  footer: {
    formatLabel: "形式:",
    editFormat: "形式を編集",
    rowCount: {
      other: "{{count}} 行"
    }
  },
  preview: {
    title: "抽出結果プレビュー",
    description: "現在のテンプレートで整形したタブ一覧",
    countLabel: "行"
  },
  formatDialog: {
    title: "エクスポート形式テンプレート",
    description: "抽出したタブ各行の出力形式をカスタマイズ",
    templateLabel: "フォーマットテンプレート",
    templatePlaceholder: "<id>. <name> - <url>",
    insertParamsLabel: "パラメータを挿入",
    insertParamTitle: "クリックして {{param}} を挿入",
    livePreviewLabel: "ライブプレビュー（先頭2件）",
    previewPlaceholder: "有効なテンプレートを入力するとプレビューを表示します",
    saveTemplate: "テンプレートを保存",
    saveTemplateTitle: "テンプレートを保存 (Ctrl+Enter)",
    invalidTemplate: "テンプレートが無効です。",
    params: {
      id: "連番 (1, 2, 3...)",
      idp: "ゼロ埋め連番 (01, 02, 03...)",
      url: "タブの完全なURL",
      urlo: "オリジン (scheme://host:port)",
      urlp: "URLパス (origin + pathname)",
      name: "ページタイトル"
    }
  },
  validation: {
    empty: "テンプレートを入力してください。",
    unsupportedParams: "未対応のパラメータ: {{params}}"
  }
} as const
