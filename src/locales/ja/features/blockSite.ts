export const jaBlockSite = {
  title: "サイトブロック管理",
  aboutTitle: "サイトブロック機能について",
  addBar: {
    placeholder: "ブロックするドメインまたはURL (例: example.com、site.com/path)",
    bulkTitle: "複数のドメイン／URLを一括追加",
    blockDomain: "ドメインをブロック",
    blockDomainDesc: "ドメイン全体をブロック (*.site.com)",
    blockUrlPath: "URLパスをブロック",
    blockUrlPathDesc: "パスのみブロック（クエリを除外）"
  },
  sort: {
    name: "名前",
    date: "更新日時",
    status: "状態"
  },
  item: {
    selectAria: "{{domain}} を選択",
    saveEdit: "編集を保存",
    cancelEdit: "編集をキャンセル",
    disableTitle: "このドメインのブロックを無効化",
    enableTitle: "このドメインのブロックを有効化",
    editTitle: "ドメインを編集",
    removeTitle: "ドメインを削除"
  },
  empty: {
    title: "ブロック中のドメインはありません",
    description: "上の入力欄からドメインを追加してください。",
    noMatchTitle: "一致するドメインがありません",
    noMatchDescription: "現在の状態フィルターに一致するドメインはありません。"
  },
  bulkDialog: {
    title: "複数のドメイン／URLを追加",
    description: "ドメインまたはURLパスを1行ずつ貼り付けてください",
    label: "ドメイン＆URLパターン一覧",
    hint: "重複や無効な項目は自動的に通知されます。",
    confirm: "ドメインを追加",
    confirmTitle: "ドメインを追加 (Ctrl+Enter)"
  },
  infoDialog: {
    title: "サイトブロック機能",
    description: "ブラウザ全体で特定ドメインへのアクセスを制限します",
    useful1: "広告やトラッキングドメインのブロック",
    useful2: "集中を妨げるサイトへのアクセス制限",
    useful3: "作業に集中できる閲覧環境の維持",
    useful4: "悪意のあるサイトや不要なサイトのブロック",
    step1: "上の入力欄からブロックリストにドメインを追加",
    step2: "変更はブラウザのブロックルールに自動反映",
    step3: "対象ドメインへの接続をブラウザが能動的に遮断",
    step4: "送受信のリクエストを両方ブロック",
    feature1:
      "メインドメインと全サブドメインをブロック（例: example.com で www.example.com も対象）",
    feature2: "すべてのリソース種別（ページ、スクリプト、画像など）をブロック",
    feature3: "リスト内のドメインの編集・有効／無効切替・削除",
    feature4: "複数ドメインの一括選択とまとめて管理"
  },
  confirm: {
    removeTitle: "ブロックしたドメインを削除しますか？",
    removeDescription: "「{{domain}}」のブロックを解除して削除しますか？",
    disableSelectedTitle: "選択した {{count}} 件のドメインを無効化しますか？",
    disableSelectedDescription:
      "選択中の有効な {{count}} 件のドメインのブロックを一時停止します。",
    enableSelectedTitle: "選択した {{count}} 件のドメインを有効化しますか？",
    enableSelectedDescription:
      "選択中の停止している {{count}} 件のドメインのブロックを再開します。",
    deleteSelectedTitle: "選択した {{count}} 件のドメインを削除しますか？",
    deleteSelectedDescription:
      "選択した {{count}} 件のドメインをブロックリストから削除し、通常アクセスに戻します。"
  },
  toasts: {
    invalidPattern: "無効なドメインまたはURLパターンです。",
    invalidDomain: "無効なドメインです。",
    invalidActiveTab: "現在のタブは有効なHTTP URLではありません。",
    extractDomainFailed: "現在のタブからドメインを取得できませんでした。",
    extractPathFailed: "現在のタブからURLパスを取得できませんでした。",
    blockedDomain: "ドメイン「{{domain}}」をブロックしました。",
    blockedPath: "URLパス「{{path}}」をブロックしました。",
    noValidDomains: "有効なドメインが指定されていません。",
    bulkAddedAll: {
      other: "{{count}} 件のドメインをブロックしました。"
    },
    bulkAddedPartial: {
      other: "{{count}} 件ブロック · {{skipped}}。"
    },
    bulkAddedNone: "ブロックできたドメインはありません: {{skipped}}。"
  },
  validation: {
    empty: "入力内容が空です。",
    invalidHost: "URLパターン内のドメイン／ホストが無効です。",
    minSegments: "ドメインは2セグメント以上必要です（例: example.com）。",
    invalidFormat: "ドメイン形式が無効です。",
    duplicate: "このドメインまたはパターンはすでにブロック済みです。"
  }
} as const
