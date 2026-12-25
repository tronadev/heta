export const koBatchUrl = {
  title: "일괄 링크",
  linkCount: {
    other: "({{count}}개 링크)"
  },
  linkCountBare: {
    other: "링크 {{count}}개"
  },
  toolbar: {
    addActiveTab: "현재 탭 URL을 목록에 추가",
    addActiveTabLocked: "일괄 열기가 진행 중일 때는 URL을 추가할 수 없습니다",
    addedActiveTab: "현재 탭 URL을 추가했습니다",
    importPattern: "패턴으로 가져오기",
    clearLinks: "링크 지우기"
  },
  textarea: {
    placeholder: "URL을 한 줄에 하나씩 붙여넣거나 패턴으로 가져오세요...",
    lockedTitle: "일괄 열기 진행 중입니다. URL을 편집하려면 진행 상태를 초기화하세요.",
    lockedBadge: "잠김 (진행 중)"
  },
  controls: {
    sizeLabel: "개수:",
    openAll: "전체",
    openEach: "분할",
    resetProgress: "일괄 진행 상태 초기화",
    settingsTitle: "일괄 설정",
    settingsButtonTitle: "일괄 열기 설정",
    openModeLabel: "열기 모드:",
    modes: {
      normal: "일반",
      antiRedirect: "리디렉션 방지",
      freeze: "동결"
    },
    modeDescriptions: {
      normal: "보호 없이 일반 방식으로 탭을 엽니다.",
      antiRedirect:
        "사용자 클릭은 허용하면서 백그라운드 자동 리디렉션을 차단합니다.",
      freeze: "열린 각 탭을 대상 URL에 엄격하게 고정합니다."
    },
    moreActionsTitle: "현재 URL에 대한 추가 작업",
    addToInstance: "세션에 추가",
    createInstance: "새 세션 만들기",
    blockDomains: "도메인 차단",
    blockUrlPaths: "URL 경로 차단",
    openedProgress:
      "일괄 {{batch}}/{{totalBatches}} 열림 ({{opened}}/{{total}})",
    readyProgress: "준비 완료 (총 {{count}}개 URL)"
  },
  patternDialog: {
    title: "패턴으로 가져오기",
    step1Desc: "URL 패턴과 ID 범위를 설정하세요",
    step2Desc: "미리보기 확인 후 가져오기",
    urlPatternLabel: "URL 패턴",
    urlPatternPlaceholder: "https://example.com/item/{id}",
    prependWwwTitle: "https://www. 앞에 추가",
    insertIdTitle: "{id} 자리 표시자 삽입",
    idRangeLabel: "ID 범위",
    startIdPlaceholder: "시작 ID",
    endIdPlaceholder: "끝 ID",
    shiftRangeTitle: "범위 앞으로 이동",
    previewLabel: "생성된 URL 미리보기",
    previewMore: "... (외 {{count}}개 URL) ...",
    continueTitle: "계속 (Ctrl+Enter)",
    importTitle: "가져오기 (Ctrl+Enter)",
    importButton: "URL {{count}}개 가져오기",
    noUrlsGenerated: "생성된 URL이 없습니다.",
    generateFailed: "URL을 생성하지 못했습니다."
  },
  confirm: {
    clearTitle: "모든 URL을 지우시겠습니까?",
    clearDescription: "일괄 목록에서 URL {{count}}개를 모두 제거합니다.",
    clearConfirm: "URL 지우기",
    blockDomainsTitle: "추출된 도메인을 차단하시겠습니까?",
    blockDomainsDescription:
      "현재 URL에서 고유 도메인 {{count}}개를 찾았습니다. 차단 목록에 추가하시겠습니까?",
    blockDomainsConfirm: "도메인 차단",
    blockPathsTitle: "추출된 URL 경로를 차단하시겠습니까?",
    blockPathsDescription:
      "현재 URL에서 고유 URL 경로 {{count}}개를 찾았습니다. 차단 목록에 추가하시겠습니까?",
    blockPathsConfirm: "URL 경로 차단"
  },
  toasts: {
    allOpenedReset: "모든 URL이 이미 열렸습니다. 진행 상태를 초기화합니다.",
    invalidActiveTab: "현재 탭이 유효한 HTTP URL이 아닙니다.",
    urlAlreadyInList: "이 URL은 이미 목록에 있습니다.",
    getActiveTabFailed: "현재 탭 정보를 가져오지 못했습니다.",
    noValidDomains: "URL에서 유효한 도메인을 추출할 수 없습니다.",
    noValidPaths: "URL에서 유효한 경로를 추출할 수 없습니다.",
    domainsAlreadyBlocked: "추출된 모든 도메인이 이미 차단 목록에 있습니다.",
    pathsAlreadyBlocked: "추출된 모든 URL 경로가 이미 차단 목록에 있습니다.",
    addedDomains: "새 도메인 {{count}}개를 차단 목록에 추가했습니다.",
    addedPaths: "새 URL 경로 {{count}}개를 차단 목록에 추가했습니다.",
    addedToInstance: "\"{{name}}\" 세션에 URL을 추가했습니다.",
    addToInstanceFailed: "세션에 URL을 추가하지 못했습니다.",
    createdInstance: "URL {{count}}개가 포함된 새 세션 \"{{name}}\"을(를) 만들었습니다.",
    createInstanceFailed: "세션을 만들지 못했습니다."
  },
  validation: {
    patternRequired: "URL 패턴을 입력하세요.",
    missingPlaceholder: "패턴에 {id} 자리 표시자가 포함되어야 합니다.",
    invalidNumbers: "시작 ID와 끝 ID는 유효한 숫자여야 합니다.",
    startGreaterThanEnd: "시작 ID는 끝 ID보다 작거나 같아야 합니다.",
    rangeTooLarge: "범위가 너무 큽니다(최대 10,000개 URL)."
  }
} as const
