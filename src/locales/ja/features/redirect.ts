export const jaRedirect = {
  title: "リダイレクト管理",
  aboutTitle: "リダイレクト機能について",
  addBar: {
    fromPlaceholder: "リダイレクト元パターン (例: *.ads.com)",
    toPlaceholder: "リダイレクト先URL (例: google.com)",
    preservePathAria: "パスとクエリを保持",
    preservePathOn: "パス・クエリ・ハッシュを保持: オン",
    preservePathOff: "パス・クエリ・ハッシュを保持: オフ",
    bulkTitle: "複数のリダイレクトルールを一括追加"
  },
  sort: {
    source: "リダイレクト元URL",
    target: "リダイレクト先URL",
    date: "更新日時",
    status: "状態"
  },
  item: {
    fromPlaceholder: "リダイレクト元パターン",
    toPlaceholder: "リダイレクト先URL",
    selectAria: "{{url}} を選択",
    keepPathBadge: "パス保持",
    preservePathOnAria: "{{url}} のパス保持を無効化",
    preservePathOffAria: "{{url}} のパス保持を有効化",
    preservePathOnTitle: "パス・クエリ・ハッシュ保持: オン（クリックでオフ）",
    preservePathOffTitle: "パス・クエリ・ハッシュ保持: オフ（クリックでオン）",
    saveEdit: "編集を保存",
    cancelEdit: "編集をキャンセル",
    disableTitle: "このルールを無効化",
    enableTitle: "このルールを有効化",
    editTitle: "ルールを編集",
    removeTitle: "ルールを削除"
  },
  empty: {
    title: "リダイレクトルールはありません",
    description: "上の入力欄からルールを追加してください。",
    noMatchTitle: "一致するルールがありません",
    noMatchDescription: "現在の状態フィルターに一致するルールはありません。"
  },
  bulkDialog: {
    title: "複数のリダイレクトルールを追加",
    description: "1行に1ルールずつ、リダイレクト元URLとリダイレクト先URLをスペース区切りで入力",
    label: "ルール一覧 (fromUrl toUrl)",
    hint: "ヒント: リダイレクト先URLに http:// や https:// がない場合、自動で https:// が付与されます。",
    keepPath: "パスとクエリを保持",
    confirm: "ルールを追加",
    confirmTitle: "ルールを追加 (Ctrl+Enter)"
  },
  infoDialog: {
    title: "リダイレクト管理機能",
    description: "あるURLパターンへのリクエストを別URLへ自動リダイレクトします",
    useful1: "旧ドメインから新ドメインへの自動リダイレクト",
    useful2: "広告やトラッカーを空白ページへリダイレクトして遮断",
    useful3: "よく使うページへのカスタムショートカット作成",
    useful4: "トラッキングURLをプライバシー配慮先へリダイレクト",
    step1: "リダイレクト元URLパターンを入力（* ワイルドカード対応）",
    step2: "リダイレクト先URLを入力（スキーム省略時は https:// を自動付与）",
    step3: "「+ 追加」をクリックするか Enter を押す",
    step4: "変更はブラウザのネットワークルールへ自動同期",
    feature1: "ワイルドカード対応（*.example.com や example.com）",
    feature2: "複数リダイレクトルールの一括追加",
    feature3: "各ルールのインライン編集・有効／無効切替",
    feature4: "Declarative Net Request への即時自動同期"
  },
  confirm: {
    removeTitle: "リダイレクトルールを削除しますか？",
    removeDescription: "「{{fromUrl}}」から「{{toUrl}}」へのルールを削除しますか？",
    disableSelectedTitle: "選択した {{count}} 件のルールを無効化しますか？",
    disableSelectedDescription:
      "選択中の有効な {{count}} 件のルールのリダイレクトを一時停止します。",
    enableSelectedTitle: "選択した {{count}} 件のルールを有効化しますか？",
    enableSelectedDescription:
      "選択中の停止している {{count}} 件のルールのリダイレクトを再開します。",
    deleteSelectedTitle: "選択した {{count}} 件のルールを削除しますか？",
    deleteSelectedDescription: "選択した {{count}} 件のルールを設定から削除します。"
  },
  toasts: {
    emptySource: "リダイレクト元URLを入力してください。",
    emptyTarget: "リダイレクト先URLを入力してください。",
    invalidRule: "無効なルールです。",
    noValidRules: "有効なリダイレクトルールがありません。",
    bulkAddedAll: {
      other: "{{count}} 件のリダイレクトルールを追加しました。"
    },
    bulkAddedPartial: {
      other: "{{count}} 件追加 · {{skipped}}。"
    },
    bulkAddedNone: "リダイレクトルールを追加できませんでした: {{skipped}}。"
  },
  validation: {
    emptySource: "リダイレクト元URLを入力してください。",
    emptyTarget: "リダイレクト先URLを入力してください。",
    minSegments: "リダイレクト元URLパターンは2セグメント以上必要です。",
    invalidSourceFormat: "リダイレクト元URLパターンの形式が無効です。",
    invalidTargetUrl: "リダイレクト先URLが無効です。",
    duplicate: "このリダイレクトルールはすでに存在します。"
  }
} as const
