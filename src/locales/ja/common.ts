export const jaCommon = {
  actions: {
    add: "追加",
    addMultiple: "一括追加",
    apply: "適用",
    back: "戻る",
    cancel: "キャンセル",
    clear: "クリア",
    clearAll: "すべてクリア",
    close: "閉じる",
    confirm: "確認",
    continue: "続行",
    copy: "コピー",
    copyAll: "すべてコピー",
    copied: "コピーしました",
    copiedUrl: "URLをコピーしました",
    create: "作成",
    delete: "削除",
    deleteSelected: "選択項目を削除",
    deleteSelectedConfirm: "選択項目を削除",
    disableSelected: "選択項目を無効化",
    disableSelectedConfirm: "選択項目を無効化",
    download: "ダウンロード",
    edit: "編集",
    enableSelected: "選択項目を有効化",
    enableSelectedConfirm: "選択項目を有効化",
    export: "エクスポート",
    import: "インポート",
    load: "読み込む",
    moreOptions: "その他のオプション",
    open: "開く",
    refresh: "更新",
    remove: "削除",
    reset: "リセット",
    resetFilter: "フィルターをリセット",
    save: "保存",
    saveChanges: "変更を保存",
    selectAll: "すべて選択",
    show: "表示",
    unpin: "固定解除"
  },
  states: {
    adding: "追加中...",
    creating: "作成中...",
    loading: "読み込み中...",
    opening: "開いています...",
    saving: "保存中...",
    modifiedAt: "更新: {{date}}",
    none: "(なし)"
  },
  bulk: {
    actions: "一括操作",
    actionsCount: "一括操作 ({{count}})",
    selectAll: "すべて選択",
    clearSelection: "選択解除",
    invertSelection: "選択を反転",
    duplicates: {
      other: "重複 {{count}} 件"
    },
    invalid: "無効 {{count}} 件",
    addedAll: "{{count}} 件の{{entity}}を{{action}}しました。",
    addedPartial: "{{action}}: {{count}} 件 · {{skipped}}。",
    addedNone: "{{entity}}は追加されませんでした: {{skipped}}。"
  },
  sortFilter: {
    label: "並び替え・フィルター",
    sortBy: "並び替え",
    status: "状態",
    reset: "リセット",
    asc: "昇順",
    desc: "降順",
    all: "すべて",
    active: "有効",
    disabled: "無効",
    paused: "一時停止",
    oldest: "古い順",
    newest: "新しい順",
    aToZ: "A–Z",
    zToA: "Z–A"
  },
  modal: {
    close: "閉じる",
    closeWithKey: "閉じる (`)",
    closeWithKeys: "閉じる (` または Esc)"
  },
  dialog: {
    usefulFor: "こんな用途に便利:",
    howToUse: "使い方:",
    features: "機能:",
    keyFeatures: "主な機能:"
  },
  counts: {
    selected: "{{count}} 件選択",
    active: "有効 {{count}} 件",
    total: "合計 {{count}} 件"
  },
  preview: {
    noItems: "表示する項目がありません。"
  }
} as const
