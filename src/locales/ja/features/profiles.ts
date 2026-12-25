export const jaProfiles = {
  title: "プロファイル管理",
  aboutTitle: "プロファイル管理機能について",
  header: {
    exportAllAria: "全プロファイルをJSONにエクスポート",
    exportEmptyTitle: "エクスポートするプロファイルがありません",
    importTitle: "JSONからプロファイルをインポート"
  },
  capsule: {
    profiles: {
      other: "{{count}} プロファイル"
    }
  },
  card: {
    scopeCount: {
      other: "{{count}} スコープ"
    },
    includedScopesTitle: "含まれるスコープ:\n{{items}}",
    noScopesTitle: "含まれるスコープなし",
    saveAria: "現在の状態を {{name}} に保存",
    saveTitle: "現在のワークスペースをこのプロファイルに保存",
    reapplyAria: "有効なプロファイル {{name}} を再適用",
    loadAria: "プロファイル {{name}} を読み込む",
    reapplyTitle: "有効なプロファイル（クリックで再適用）",
    loadTitle: "このプロファイルを読み込み／有効化",
    moreOptionsAria: "{{name}} のその他のオプション"
  },
  scopes: {
    batchUrl: {
      label: "一括リンク",
      description: "一括リンク",
      summaryUrls: "一括リンク ({{count}} 件)",
      summaryPattern: "一括リンク (パターン)"
    },
    extractor: {
      label: "URLエクスポート",
      description: "URLエクスポート"
    },
    blockSite: {
      label: "サイトブロック",
      description: "サイトブロック"
    },
    redirect: {
      label: "リダイレクトルール",
      description: "リダイレクトルール"
    },
    instances: {
      label: "セッション",
      description: "セッション（保存済みワークスペースとタブ）"
    },
    summaryCount: "{{label}} ({{count}})",
    summaryEmpty: "{{label}} (空 — 現在の内容をクリア)"
  },
  empty: {
    title: "プロファイルがありません",
    descriptionPrefix: "まずは ",
    createHighlight: "+ 作成",
    orText: " または ",
    importHighlight: "インポート",
    descriptionSuffix: " をクリックしましょう。"
  },
  formDialog: {
    createTitle: "新規プロファイルを作成",
    editTitle: "プロファイルを編集",
    createDescription: "対象スコープを選んで拡張機能の設定を保存",
    editDescription: "プロファイル詳細と対象スコープを更新",
    nameLabel: "プロファイル名",
    namePlaceholder: "例: 仕事用、開発環境、買い物",
    descriptionLabel: "説明",
    optionalLabel: "(任意)",
    descriptionPlaceholder: "このプロファイルのメモや詳細...",
    includedScopesLabel: "含めるスコープ",
    editScopesHint:
      "チェックを外したスコープは削除され、新しくチェックしたスコープには現在の状態が保存されます。変更のないスコープは既存スナップショットを保持します。",
    createButton: "プロファイルを作成",
    invalidName: "無効なプロファイル名です。",
    selectAtLeastOneScope: "少なくとも1つのスコープを選択してください。",
    createFailed: "プロファイルの作成に失敗しました。",
    updateFailed: "プロファイルの更新に失敗しました。"
  },
  infoDialog: {
    title: "プロファイル管理機能",
    description: "拡張機能の設定を保存・読み込み・切り替えできます",
    useful1: "現在の拡張機能状態を再利用可能なプロファイルとして保存",
    useful2: "仕事・学習・調査など用途別の設定切り替え",
    useful3: "JSONエクスポート／インポートでのバックアップと復元",
    useful4: "保存対象スコープ（一括・エクスポート・ブロック・リダイレクト・セッション）の選択",
    step1: "「+ 作成」をクリックし、対象スコープを選んでプロファイルを作成",
    step2: "カードの「保存」ボタンで現在のワークスペース状態に更新",
    step3: "「読み込む」ボタンで、選択スコープ以外のデータを保持したまま適用",
    step4: "オプションメニュー (...) から詳細編集・エクスポート・削除が可能",
    feature1: "スコープ単位の細かい選択: 一括URL・エクスポート・ブロック・リダイレクト・セッション",
    feature2: "標準JSONバックアップファイルでのインポート／エクスポート",
    feature3: "アクティブプロファイルの表示と素早い再同期",
    feature4: "すべての変更のタイムスタンプを自動記録"
  },
  confirm: {
    saveTitle: "プロファイル「{{name}}」を更新しますか？",
    saveDescription:
      "「{{scopes}}」の保存済みスナップショットを現在の状態で上書きしますか？",
    saveConfirm: "スナップショットを保存",
    loadTitle: "プロファイル「{{name}}」を読み込みますか？",
    loadDescription:
      "現在のワークスペースの「{{scopes}}」を置き換えます。未選択のスコープは保持されます。",
    loadConfirm: "プロファイルを読み込む",
    deleteTitle: "プロファイル「{{name}}」を削除しますか？",
    deleteDescription:
      "プロファイル「{{name}}」を削除しますか？この操作は取り消せません。",
    deleteConfirm: "プロファイルを削除"
  },
  toasts: {
    imported: "{{count}} 件のプロファイルをインポートしました。",
    invalidJson: "無効なプロファイルJSONファイルです。",
    noProfilesToExport: "エクスポートするプロファイルがありません。"
  },
  validation: {
    nameRequired: "プロファイル名を入力してください。",
    nameMinLength: "プロファイル名は2文字以上で入力してください。",
    nameDuplicate: "同じ名前のプロファイルがすでに存在します。"
  },
  messages: {
    createdAndActivated: "「{{name}}」を作成し有効化しました。",
    notFound: "プロファイルが見つかりません。",
    updated: "プロファイル「{{name}}」を更新しました。",
    snapshotSaveFailed: "プロファイルのスナップショット更新に失敗しました。",
    snapshotSaved: "現在のワークスペースを「{{name}}」に保存しました。",
    applyStateFailed: "プロファイル状態の適用に失敗しました。",
    restoreInstancesFailed: "プロファイルのセッション復元に失敗しました。",
    activated: "プロファイル「{{name}}」を有効化しました。",
    activateFailed: "プロファイルの有効化に失敗しました。",
    deleteFailed: "プロファイルの削除に失敗しました。",
    deleted: "プロファイル「{{name}}」を削除しました。",
    noValidProfilesInJson: "JSONファイル内に有効なプロファイルが見つかりませんでした。",
    importSaveFailed: "インポートしたプロファイルの保存に失敗しました。"
  },
  importPage: {
    documentTitle: "プロファイルをインポート - Heta",
    dropzoneAria: "JSONファイルをアップロード",
    dropzoneHint:
      "クリックして .json ファイルを選択するか、ここにドラッグ＆ドロップしてください。v1 と v2 の両方のプロファイル形式に対応しています。"
  }
} as const
