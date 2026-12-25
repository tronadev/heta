export const jaBatchUrl = {
  title: "一括リンク",
  linkCount: {
    other: "({{count}}件)"
  },
  linkCountBare: {
    other: "{{count}}件"
  },
  toolbar: {
    addActiveTab: "現在のタブのURLを追加",
    addActiveTabLocked: "一括オープン中はURLを追加できません",
    addedActiveTab: "現在のタブのURLを追加しました",
    importPattern: "パターンからインポート",
    clearLinks: "リンクをクリア"
  },
  textarea: {
    placeholder: "URLを1行ずつ貼り付けるか、パターンからインポート...",
    lockedTitle: "一括オープン進行中です。URLを編集するには進捗をリセットしてください。",
    lockedBadge: "ロック中（進行中）"
  },
  controls: {
    sizeLabel: "件数:",
    openAll: "すべて開く",
    openEach: "分割して開く",
    resetProgress: "進捗をリセット",
    settingsTitle: "一括オープン設定",
    settingsButtonTitle: "一括オープンの設定",
    openModeLabel: "オープンモード:",
    modes: {
      normal: "通常",
      antiRedirect: "リダイレクト防止",
      freeze: "凍結"
    },
    modeDescriptions: {
      normal: "保護なしで通常どおりタブを開きます。",
      antiRedirect:
        "自動リダイレクトをブロックし、ユーザー操作のクリックは許可します。",
      freeze: "開いた各タブを移動先URLに厳格に固定します。"
    },
    moreActionsTitle: "現在のURLに対する操作",
    addToInstance: "セッションに追加",
    createInstance: "新しいセッションを作成",
    blockDomains: "ドメインをブロック",
    blockUrlPaths: "URLパスをブロック",
    openedProgress:
      "バッチ {{batch}}/{{totalBatches}} をオープン済み ({{opened}}/{{total}})",
    readyProgress: "準備完了（合計 {{count}} 件）"
  },
  patternDialog: {
    title: "パターンからインポート",
    step1Desc: "URLパターンとID範囲を設定",
    step2Desc: "プレビューを確認してインポート",
    urlPatternLabel: "URLパターン",
    urlPatternPlaceholder: "https://example.com/item/{id}",
    prependWwwTitle: "https://www. を先頭に挿入",
    insertIdTitle: "{id} プレースホルダーを挿入",
    idRangeLabel: "ID範囲",
    startIdPlaceholder: "開始ID",
    endIdPlaceholder: "終了ID",
    shiftRangeTitle: "範囲を次へシフト",
    previewLabel: "生成URLプレビュー",
    previewMore: "...（ほか {{count}} 件）...",
    continueTitle: "続行 (Ctrl+Enter)",
    importTitle: "インポート (Ctrl+Enter)",
    importButton: "{{count}} 件のURLをインポート",
    noUrlsGenerated: "URLが生成されませんでした。",
    generateFailed: "URLの生成に失敗しました。"
  },
  confirm: {
    clearTitle: "すべてのURLをクリアしますか？",
    clearDescription: "リスト内の {{count}} 件のURLをすべて削除します。",
    clearConfirm: "URLをクリア",
    blockDomainsTitle: "抽出したドメインをブロックしますか？",
    blockDomainsDescription:
      "現在のURLから {{count}} 件の固有ドメインが見つかりました。ブロックリストに追加しますか？",
    blockDomainsConfirm: "ドメインをブロック",
    blockPathsTitle: "抽出したURLパスをブロックしますか？",
    blockPathsDescription:
      "現在のURLから {{count}} 件の固有URLパスが見つかりました。ブロックリストに追加しますか？",
    blockPathsConfirm: "URLパスをブロック"
  },
  toasts: {
    allOpenedReset: "すべてのURLを開き終えました。進捗をリセットします。",
    invalidActiveTab: "現在のタブは有効なHTTP URLではありません。",
    urlAlreadyInList: "このURLはすでにリストにあります。",
    getActiveTabFailed: "現在のタブを取得できませんでした。",
    noValidDomains: "URLから有効なドメインを抽出できませんでした。",
    noValidPaths: "URLから有効なURLパスを抽出できませんでした。",
    domainsAlreadyBlocked: "抽出したドメインはすべてブロック済みです。",
    pathsAlreadyBlocked: "抽出したURLパスはすべてブロック済みです。",
    addedDomains: "{{count}} 件の新しいドメインをブロックリストに追加しました。",
    addedPaths: "{{count}} 件の新しいURLパスをブロックリストに追加しました。",
    addedToInstance: "セッション「{{name}}」にURLを追加しました。",
    addToInstanceFailed: "セッションへのURL追加に失敗しました。",
    createdInstance: "新規セッション「{{name}}」を作成しました（{{count}} 件）。",
    createInstanceFailed: "セッションの作成に失敗しました。"
  },
  validation: {
    patternRequired: "URLパターンを入力してください。",
    missingPlaceholder: "パターンに {id} を含めてください。",
    invalidNumbers: "開始IDと終了IDは有効な数値である必要があります。",
    startGreaterThanEnd: "開始IDは終了ID以下にしてください。",
    rangeTooLarge: "範囲が大きすぎます（最大 10,000 件）。"
  }
} as const
