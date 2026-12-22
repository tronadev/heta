export const jaInstances = {
  title: "セッション管理",
  aboutTitle: "セッション機能について",
  capsule: {
    instances: {
      other: "{{count}} セッション"
    },
    tabs: {
      other: "{{count}} タブ"
    },
    groups: {
      other: "{{count}} グループ"
    },
    clickToView: "クリックして表示",
    empty: "このセッションに保存されたタブはありません。",
    untitledGroup: "無題のグループ",
    more: "...ほか {{count}} 件"
  },
  card: {
    linkedTitle: "右クリックのコンテキストメニューと連携中",
    recentlySavedTitle: "最近保存したセッション",
    recentlyOpenedTitle: "最近開いたセッション",
    addTabTitle: "現在のタブを追加（タブは開いたまま）",
    pushTabTitle: "現在のタブを移動（追加してタブを閉じる）",
    popTabTitle: "タブを取り出す（先頭タブを開いてリストから削除）",
    saveTabsTitle: "現在のウィンドウのタブとグループをこのセッションに保存",
    openTabsTitle: "このセッションのタブを開く",
    openInBatch: "一括リンクで開く",
    linkMenu: "メニューに連携",
    unlinkMenu: "メニュー連携を解除",
    empty: "空にする"
  },
  empty: {
    title: "保存済みセッションはありません",
    descriptionPrefix: "まずは ",
    descriptionHighlight: "+ 作成",
    descriptionSuffix: " をクリックして現在のワークスペースを保存しましょう。"
  },
  formDialog: {
    createTitle: "新規セッションを作成",
    editTitle: "セッションを編集",
    createDescription: "開いているタブをスナップショットとして保存",
    editDescription: "セッション名・カラー・アイコンを更新",
    nameLabel: "セッション名",
    namePlaceholder: "例: 調査用、仕事プロジェクト、毎日の読書",
    colorLabel: "カラータグ",
    iconLabel: "アイコン",
    withCurrentTabs: "現在開いているタブとグループを含めて作成",
    createButton: "セッションを作成",
    invalidName: "無効なセッション名です。",
    createFailed: "セッションの作成に失敗しました。",
    updateFailed: "セッションの更新に失敗しました。"
  },
  openDialog: {
    title: "「{{name}}」を開く",
    titleFallback: "セッションを開く",
    description: "{{summary}} の復元方法を選択",
    descriptionFallback: "開き方を選択",
    tabGroupsUnsupported:
      "このブラウザバージョンはTab Groups APIに未対応です。",
    flattenGroups: {
      other: "{{count}} 個の保存済みグループを1つにまとめます。"
    },
    confirm: "タブを開く",
    modes: {
      append: {
        label: "追加して開く",
        description: "現在のウィンドウに追加（グループを保持）。"
      },
      replace: {
        label: "すべて置換",
        description: "現在のウィンドウの固定外タブを置換（固定タブは保持）。"
      },
      group: {
        label: "新規タブグループ",
        description: "セッション名の新しいグループにまとめて開く。"
      },
      newWindow: {
        label: "新規ウィンドウ",
        description: "新しいウィンドウで開く（保存グループを保持）。"
      }
    }
  },
  selectDialog: {
    title: "既存のセッションに追加",
    description: "{{count}} 件のURLを追加するセッションを選択",
    noInstances: "セッションがありません。先に新規作成してください。",
    tabCount: "{{count}} タブ"
  },
  preview: {
    title: "セッション: {{name}}",
    titleFallback: "タブ",
    description: "「{{name}}」内の保存済みタブ",
    instanceFallback: "セッション",
    countLabel: "タブ"
  },
  infoDialog: {
    title: "セッション管理機能",
    description: "複数のタブワークスペースを作成・保存・復元します",
    useful1: "プロジェクト・トピック・作業別の整理",
    useful2: "異なるタブセットの素早い切り替え",
    useful3: "特定のタブ構成の保存と復元",
    useful4: "複数ブラウザセッションの効率的な管理",
    step1: "「+ 作成」をクリックして新しいセッションを作成",
    step2: "「保存」で現在のタブとタブグループをスナップショット保存",
    step3:
      "「開く」で追加・置換・新規タブグループ（1つに統合）・新規ウィンドウから復元方法を選択",
    step4: "いつでもセッションの整理や削除が可能",
    feature1: "タブグループのタイトル・色・折りたたみ状態を保持",
    feature2: "識別しやすいカラータグとカスタムアイコン",
    feature3: "各セッションのタブ数・グループ数プレビュー",
    feature4: "最近保存・最近開いたセッションのバッジ表示",
    feature5: "前回選択した復元モードを自動記憶"
  },
  confirm: {
    overwriteTitle: "「{{name}}」を上書きしますか？",
    overwriteDescription:
      "「{{name}}」に保存されている {{count}} タブを、現在のウィンドウのタブとタブグループで置き換えます。",
    overwriteConfirm: "上書き保存",
    deleteTitle: "セッション「{{name}}」を削除しますか？",
    deleteDescription:
      "このセッションと保存された {{count}} タブを完全に削除します。",
    deleteWarning:
      "このセッション内の {{count}} タブがすべて完全に削除されます。",
    deleteConfirm: "セッションを削除",
    openInBatchTitle: "一括リンクで開きますか？",
    openInBatchDescription:
      "「{{name}}」の {{count}} 件のURLを一括リンクに読み込み、「一括」タブへ切り替えますか？",
    openInBatchConfirm: "一括リンクで開く",
    emptyTitle: "「{{name}}」のタブを空にしますか？",
    emptyDescription:
      "このセッション内の {{count}} タブをすべてクリアします。セッション自体は削除されません。",
    emptyConfirm: "空にする"
  },
  toasts: {
    noSavedTabs: "セッション「{{name}}」に保存されたタブはありません。",
    noTabsForBatch: "「{{name}}」に一括リンクで開くタブがありません。",
    alreadyEmpty: "「{{name}}」はすでに空です。",
    updateFailed: "セッションの更新に失敗しました。"
  },
  validation: {
    nameRequired: "セッション名を入力してください。",
    nameMinLength: "セッション名は2文字以上で入力してください。"
  },
  messages: {
    created: "セッション「{{name}}」を作成しました。",
    createFailed: "セッションの作成に失敗しました。",
    noTabsToSave: "保存できるタブがありません。",
    notFound: "セッションが見つかりません。",
    saveFailed: "セッションの保存に失敗しました。",
    savedTabs: "{{count}} タブを保存しました。",
    savedTabsWithGroups: "{{count}} タブ（{{groupCount}} グループ）を保存しました。",
    noTabs: "このセッションにはタブがありません。",
    openFailed: "タブを開けませんでした。",
    openedAppend: "{{count}} タブを追加して開きました。",
    openedReplace: "ワークスペースを {{count}} タブで置き換えました。",
    openedGroup: "{{count}} タブを新しいタブグループで開きました。",
    openedNewWindow: "{{count}} タブを新しいウィンドウで開きました。",
    noValidActiveTab: "有効なWebタブが開かれていません。",
    updateFailed: "セッションの更新に失敗しました。",
    pushedTab: "タブを「{{name}}」に移動しました。",
    addedTab: "タブを「{{name}}」に追加しました。",
    noValidUrls: "追加できる有効なURLがありません。",
    addedUrls: "{{count}} 件のURLを「{{name}}」に追加しました。",
    noTabsToPop: "取り出せるタブがこのセッションにありません。",
    poppedTab: "タブ「{{title}}」を取り出しました。",
    emptyFailed: "セッションを空にできませんでした。",
    emptiedTabs: "「{{name}}」のすべてのタブを空にしました。",
    deleteFailed: "セッションの削除に失敗しました。",
    deleted: "セッション「{{name}}」を削除しました。",
    unlinkedMenu: "「{{name}}」のコンテキストメニュー連携を解除しました。",
    unlinkedMenuGeneric: "セッションのコンテキストメニュー連携を解除しました。",
    linkedMenu: "「{{name}}」をブラウザのコンテキストメニューに連携しました！",
    linkedMenuGeneric: "セッションをブラウザのコンテキストメニューに連携しました！"
  }
} as const
