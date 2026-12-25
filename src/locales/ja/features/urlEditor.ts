export const jaUrlEditor = {
  title: "URL編集",
  aboutTitle: "URL編集機能について",
  capsule: {
    params: {
      other: "クエリ {{count}} 件"
    }
  },
  header: {
    clean: "クリーン",
    cleanCount: "クリーン ({{count}})",
    cleanTooltip: "URLをクリーン — {{actions}}{{rules}}",
    unwrapAction: "{{rule}} を展開",
    cleanPathAction: "追跡パスを除去",
    removeParamsAction: {
      other: "トラッキングパラメータ {{count}} 件を除去"
    },
    reloadTitle: "現在のタブからURLを再読み込み",
    reloadedTitle: "URLを再読み込みしました"
  },
  form: {
    currentUrl: "現在のURL",
    currentUrlPlaceholder: "https://example.com/path?query=1#section",
    scheme: "スキーム",
    schemePlaceholder: "https",
    host: "ホスト",
    hostPlaceholder: "example.com",
    port: "ポート",
    portPlaceholder: "443",
    path: "パス",
    pathPlaceholder: "/path/to/resource",
    fragment: "フラグメント",
    fragmentPlaceholder: "section-name"
  },
  queryParams: {
    title: "クエリパラメータ",
    clearAll: "すべてクリア",
    clearAllTitle: "すべてのクエリパラメータをクリア",
    addParameter: "パラメータを追加",
    keyPlaceholder: "キー",
    valuePlaceholder: "値",
    keyAria: "パラメータ {{index}} のキー",
    valueAria: "パラメータ {{index}} の値",
    removeAria: "パラメータ {{name}} を削除",
    removeTitle: "パラメータを削除",
    empty: "クエリパラメータはありません。「パラメータを追加」で追加できます。"
  },
  preview: {
    title: "プレビュー",
    unpin: "固定解除",
    pinToBottom: "下部に固定",
    unpinTitle: "プレビューの下部固定を解除",
    pinTitle: "プレビューを下部に固定",
    empty: "プレビューはありません"
  },
  footer: {
    copyPreview: "プレビューをコピー",
    applyToTab: "タブに適用",
    applyTitle: "現在のタブに適用 (Ctrl+Enter)"
  },
  infoDialog: {
    title: "URL編集機能",
    description:
      "URLを分解し、トラッキングパラメータの削除・各要素の編集・再構築を行います",
    useful1: "スキーム — プロトコル (https, http)",
    useful2: "ホスト — ドメイン名またはIPアドレス (example.com)",
    useful3: "ポート — 任意のポート番号 (例: 443, 8080)",
    useful4: "パス — リソースパス (例: /app/dashboard)",
    useful5: "クエリパラメータ — キー／値のペアを行単位で追加・編集",
    useful6: "フラグメント — # 以降のアンカー部分",
    step1: "「現在のURL」にURLを入力／貼り付けるか、下の各要素を編集",
    step2:
      "トラッキングパラメータやリダイレクトラッパーを検出した場合は、ヘッダーの「クリーン」で除去",
    step3: "クエリパラメータ（キー・値）を追加／削除／編集",
    step4: "Ctrl + Enter（または Cmd + Enter）で現在のタブに即時適用",
    step5: "「プレビューをコピー」で作成したURLをクリップボードにコピー",
    feature1: "起動時に現在のアクティブタブのURLを自動取得",
    feature2: "現在のURLを編集可能な各要素へ即時分解し、ライブプレビュー表示",
    feature3:
      "主要サイト（Google、YouTube、Amazon、Shopee、Facebook、X、TikTok、Redditなど）の追跡パラメータ対応クリーンボタン",
    feature4: "保護中のタブへURL適用時に凍結設定と自動連携",
    feature5: "コピーとタブ遷移にすぐアクセスできる固定アクションバー"
  },
  confirm: {
    clearTitle: "すべてのパラメータをクリアしますか？",
    clearDescription: {
      other: "{{count}} 件のクエリパラメータをすべて削除しますか？この操作は取り消せません。"
    },
    clearConfirm: "すべてクリア"
  },
  toasts: {
    noActiveTabReload: "再読み込みできるアクティブタブのURLがありません。",
    cleaned: "URLをクリーンしました: {{details}}。",
    cleanedUnwrap: "{{rule}} を展開",
    cleanedPath: "パスをクリーン",
    cleanedParams: {
      other: "トラッキングパラメータ {{count}} 件を除去"
    },
    pinSaveFailed: "プレビューの固定設定を保存できませんでした。",
    copyFailed: "URLのコピーに失敗しました。"
  },
  validation: {
    invalidCurrentUrl:
      "スキームを含む有効な完全URLを入力してください（例: https://example.com）。",
    decomposeFailed:
      "現在のタブのURLを標準パーツに分解できませんでした。",
    invalidScheme:
      "スキームは英字で始まり、有効なURL文字のみ使用してください。",
    blockedScheme: "セキュリティ上の理由によりスキーム「{{scheme}}:」はブロックされています。",
    hostRequired: "ホストは必須です。",
    invalidHostChars:
      "ホストにスペース、スラッシュ、またはスキームプレフィックスを含めないでください。",
    portNotSupported: "「{{scheme}}:」URLではポートはサポートされていません。",
    invalidPortRange: "ポートは1〜65535の数値で入力してください。",
    invalidSyntax: "ホストまたはURLの構文が無効です。",
    enterValidUrl: "適用する有効なURLを入力してください。"
  },
  messages: {
    invalidUrl: "有効なURLを入力してください。",
    noActiveTab: "利用可能なアクティブタブがありません。",
    unlockBeforeNonHttp:
      "HTTP以外のURLへ移動する前に、このタブの凍結保護を解除してください。",
    updateFreezeFailed: "凍結保護URLの更新に失敗しました。",
    appliedAndUpdatedFreeze: "適用し、凍結保護URLを更新しました。",
    applyFailed: "現在のタブへのURL適用に失敗しました。",
    applied: "現在のタブに適用しました。"
  }
} as const
