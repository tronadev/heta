export const jaFreezeTab = {
  title: "現在のタブの保護",
  toolbar: {
    infoAria: "モードの説明とヘルプ",
    infoTitle: "モードの説明とヘルプ",
    openAria: "保護タブで開く",
    openTitle: "保護タブで開く",
    refreshAria: "タブ状態を更新",
    refreshTitle: "タブ状態を更新"
  },
  hostAccess: {
    warning: "凍結およびリダイレクト防止にはウェブサイトへのアクセス権限が必要です。",
    grantButton: "権限を付与",
    granted: "アクセス権限を付与しました。",
    required: "タブ保護を適用するにはウェブサイトへのアクセス権限が必要です。"
  },
  noHttpTab:
    "タブ凍結保護を有効にするには、有効なWebページ（http/https）を開いてください。",
  modes: {
    freeze: {
      label: "凍結モード",
      shortLabel: "凍結",
      description: "厳格ロック: リンク遷移・フォーム送信・リダイレクトを遮断",
      activeStatusLabel: "有効: ナビゲーション完全凍結",
      openButtonLabel: "凍結して開く",
      openDescription: "タブを即時ロックし、遷移とリダイレクトを遮断します。"
    },
    "anti-redirect": {
      label: "リダイレクト防止",
      shortLabel: "リダイレクト防止",
      description: "スマートロック: 自動リダイレクトを遮断し、クリック操作は許可",
      activeStatusLabel: "有効: リダイレクト防止ガード",
      openButtonLabel: "リダイレクト防止で開く",
      openDescription: "自動リダイレクトを遮断し、通常のリンククリックは許可します。"
    }
  },
  unlockTab: "ロック解除",
  unlockAll: "すべて解除",
  list: {
    title: "保護中のタブ",
    loading: "保護中のタブを読み込み中...",
    emptyTitle: "ロック中のタブはありません",
    emptyDescription:
      "任意のタブで「凍結」または「リダイレクト防止」を選ぶと、不要なページ遷移から保護できます。",
    editAria: "{{target}} のURLを編集",
    editTitle: "ロックURLを編集",
    switchAria: "{{target}} に切り替え",
    switchTitle: "このタブに切り替え",
    unlockAria: "{{target}} のロックを解除",
    unlockTitle: "ロックを解除"
  },
  openDialog: {
    title: "保護タブで開く",
    description: "保護モードを適用して新しいURLを開く",
    targetUrlLabel: "対象URL:",
    urlPlaceholder: "例: https://example.com",
    urlHint:
      "ドメインまたは完全なURLを入力してください。スキーム省略時は https:// を自動付与します。",
    selectModeLabel: "起動時の保護モードを選択:",
    invalidUrl: "有効なhttp/https URLを入力してください。",
    openFailed: "保護タブを開けませんでした。",
    launchFailed: "保護タブの起動に失敗しました。"
  },
  editDialog: {
    title: "保護URLを編集",
    descriptionWithTitle: "「{{title}}」のロックURLを更新",
    descriptionFallback: "この保護タブのロックURLを更新",
    lockedUrlLabel: "ロックURL:",
    urlPlaceholder: "例: https://example.com",
    urlHint: "スキーム省略時は https:// を自動付与します。",
    navigateCheckbox: "新しいURLへタブを移動する",
    saveUrl: "URLを保存",
    invalidUrl: "有効なhttp/https URLを入力してください。",
    updateFailed: "ロックURLの更新に失敗しました。"
  },
  infoDialog: {
    title: "タブ凍結と保護モード",
    description: "不要なリダイレクトを防ぎ、現在のページ状態を保持します",
    freezeTitle: "凍結モード [バッジ: F]",
    freezeIntro:
      "Declarative Net Request ルールでタブを現在のURLに厳格に固定します。",
    freezePoint1:
      "同一ドメインのリダイレクトやHTTP 302を含むトップレベル遷移を遮断します。",
    freezePoint2:
      "リンク遷移（a[href], area[href]）、フォーム送信、meta refreshを遮断します。",
    freezePoint3:
      "動画再生ボタン、ドロップダウン、チェックボックスなどのページ内操作は引き続き利用可能です。",
    antiTitle: "リダイレクト防止モード [バッジ: A]",
    antiIntro: "ユーザー操作による遷移と自動リダイレクトを見分ける保護モードです。",
    antiPoint1:
      "自動リダイレクト（JSによるlocation変更、疑似クリック、meta refresh、タイマー処理）を遮断します。",
    antiPoint2:
      "通常のリンククリック、フォーム送信、アドレスバー入力、ブックマーク、戻る／進むは許可します。",
    antiPoint3: "ユーザーが能動的に移動すると、ロック先URLを自動更新します。",
    badgeTitle: "ツールバーバッジ表示:",
    badgeDescription:
      "保護中のタブに切り替えると、拡張機能アイコンに凍結モード時はオレンジの「F」、リダイレクト防止モード時は紫の「A」バッジが表示されます。"
  },
  confirm: {
    unlockTitle: "保護タブのロックを解除しますか？",
    unlockDescription: "「{{title}}」の保護を無効にしますか？",
    thisTabFallback: "このタブ",
    unlockAllTitle: "すべての保護タブを解除しますか？",
    unlockAllDescription: "保護中の {{count}} タブすべての保護を無効にしますか？"
  },
  toasts: {
    updateFailed: "凍結状態の更新に失敗しました。",
    unlockFailed: "タブのロック解除に失敗しました。",
    unlockAllFailed: "タブの一括ロック解除に失敗しました。",
    switchFailed: "タブへの切り替えに失敗しました。"
  },
  messages: {
    applyRuleFailed:
      "ブラウザの保護ルールを適用できませんでした。サイトへのアクセス権限を確認してください。",
    saveStateFailed: "タブ保護状態の保存に失敗しました。",
    openTabFailed: "新しいブラウザタブを開けませんでした。",
    applyRuleNewTabFailed:
      "保護ルールを適用できませんでした。サイトへのアクセス権限を確認してください。",
    tabOpenedRuleFailed:
      "タブは開かれましたが、保護ルールを適用できませんでした。サイトへのアクセス権限を確認してください。",
    persistNewTabFailed: "新しいタブの保護状態の保存に失敗しました。",
    navigateFailed: "保護タブのページ移動に失敗しました。",
    entryNotFound: "保護タブのエントリが見つかりませんでした。",
    updateRuleFailed:
      "ブラウザの保護ルールを更新できませんでした。サイトへのアクセス権限を確認してください。",
    saveUpdatedUrlFailed: "更新された保護URLの保存に失敗しました。",
    unlockedTabs: "{{count}} タブのロックを解除しました。",
    noProtectedTabs: "解除できる保護タブがありません。",
    unlockAllFailed: "すべての保護タブのロック解除に失敗しました。",
    updateProtectionFailed: "タブ保護の更新に失敗しました。",
    cannotFreezeNonWeb: "Webページ以外は凍結できません。"
  }
} as const
