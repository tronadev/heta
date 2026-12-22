export const koFreezeTab = {
  title: "현재 탭 보호",
  toolbar: {
    infoAria: "모드 설명 및 도움말",
    infoTitle: "모드 설명 및 도움말",
    openAria: "보호된 탭으로 열기",
    openTitle: "보호된 탭으로 열기",
    refreshAria: "탭 상태 새로 고침",
    refreshTitle: "탭 상태 새로 고침"
  },
  hostAccess: {
    warning: "고정 및 리디렉션 방지 규칙을 사용하려면 웹사이트 접근 권한이 필요합니다.",
    grantButton: "권한 허용",
    granted: "웹사이트 접근 권한이 허용되었습니다.",
    required: "탭 보호를 적용하려면 웹사이트 접근 권한이 필요합니다."
  },
  noHttpTab:
    "탭 고정 보호를 활성화하려면 웹 페이지(http/https) 탭으로 전환하세요.",
  modes: {
    freeze: {
      label: "고정 모드",
      shortLabel: "고정",
      description: "강력 잠금: 링크 이동, 폼 제출 및 리디렉션 차단",
      activeStatusLabel: "활성: 전체 탐색 고정",
      openButtonLabel: "고정 모드로 열기",
      openDescription:
        "탭을 즉시 잠급니다. 모든 탐색과 리디렉션을 차단합니다."
    },
    "anti-redirect": {
      label: "리디렉션 방지",
      shortLabel: "리디렉션 방지",
      description: "스마트 잠금: 자동 리디렉션 차단, 직접 클릭 허용",
      activeStatusLabel: "활성: 리디렉션 방지 보호",
      openButtonLabel: "리디렉션 방지로 열기",
      openDescription:
        "자동 리디렉션은 차단하고 직접 링크 클릭은 허용합니다."
    }
  },
  unlockTab: "탭 잠금 해제",
  unlockAll: "모두 잠금 해제",
  list: {
    title: "보호된 탭",
    loading: "보호된 탭 불러오는 중...",
    emptyTitle: "현재 잠긴 탭이 없습니다",
    emptyDescription:
      "아무 브라우저 탭이나 활성화한 뒤 고정 또는 리디렉션 방지를 선택해 원치 않는 이동으로부터 보호하세요.",
    editAria: "{{target}} URL 편집",
    editTitle: "잠긴 URL 편집",
    switchAria: "{{target}}(으)로 전환",
    switchTitle: "이 탭으로 전환",
    unlockAria: "{{target}} 잠금 해제",
    unlockTitle: "탭 잠금 해제"
  },
  openDialog: {
    title: "보호된 탭으로 열기",
    description: "보호 모드가 즉시 적용된 상태로 새 URL 열기",
    targetUrlLabel: "대상 URL:",
    urlPlaceholder: "예: https://example.com",
    urlHint:
      "도메인 또는 전체 URL을 입력하세요. 프로토콜(https://)을 생략하면 자동으로 추가됩니다.",
    selectModeLabel: "실행할 보호 모드 선택:",
    invalidUrl: "유효한 http/https URL을 입력하세요.",
    openFailed: "보호된 탭을 열지 못했습니다.",
    launchFailed: "보호된 탭 실행에 실패했습니다."
  },
  editDialog: {
    title: "보호된 URL 편집",
    descriptionWithTitle: "\"{{title}}\"의 잠긴 URL 업데이트",
    descriptionFallback: "이 보호된 탭의 잠긴 URL 업데이트",
    lockedUrlLabel: "잠긴 URL:",
    urlPlaceholder: "예: https://example.com",
    urlHint: "프로토콜(https://)을 생략하면 자동으로 추가됩니다.",
    navigateCheckbox: "새 URL로 탭 이동",
    saveUrl: "URL 저장",
    invalidUrl: "유효한 http/https URL을 입력하세요.",
    updateFailed: "잠긴 URL을 업데이트하지 못했습니다."
  },
  infoDialog: {
    title: "탭 고정 및 보호 모드",
    description:
      "원치 않는 리디렉션을 방지하거나 현재 페이지 상태를 유지하도록 탭을 잠급니다",
    freezeTitle: "고정 모드 [배지: F]",
    freezeIntro:
      "브라우저 Declarative Net Request 규칙으로 탭을 현재 URL에 엄격하게 잠급니다.",
    freezePoint1:
      "동일 도메인 리디렉션 및 HTTP 302를 포함한 최상위 탐색을 모두 차단합니다.",
    freezePoint2:
      "탐색 링크(a[href], area[href]), 폼 제출, meta refresh 태그를 차단합니다.",
    freezePoint3:
      "동영상 재생 버튼, 드롭다운, 체크박스 같은 페이지 내 컨트롤은 계속 사용할 수 있습니다.",
    antiTitle: "리디렉션 방지 모드 [배지: A]",
    antiIntro:
      "사용자 탐색과 자동 리디렉션을 구분하는 스마트 보호 모드입니다.",
    antiPoint1:
      "자동 리디렉션(JS location 변경, 합성 클릭, meta refresh, 백그라운드 타이머 스크립트)을 차단합니다.",
    antiPoint2:
      "직접 링크 클릭, 폼 제출, 주소창 입력, 북마크, 뒤로/앞으로 탐색을 허용합니다.",
    antiPoint3:
      "직접 탐색할 때 잠긴 대상 URL을 자동으로 업데이트합니다.",
    badgeTitle: "툴바 배지 표시:",
    badgeDescription:
      "보호된 탭으로 전환하면 브라우저 툴바의 확장 프로그램 아이콘에 고정 모드는 주황색 F 배지, 리디렉션 방지 모드는 보라색 A 배지가 표시됩니다."
  },
  confirm: {
    unlockTitle: "보호된 탭의 잠금을 해제하시겠습니까?",
    unlockDescription: "\"{{title}}\"의 보호를 비활성화하시겠습니까?",
    thisTabFallback: "이 탭",
    unlockAllTitle: "모든 보호된 탭의 잠금을 해제하시겠습니까?",
    unlockAllDescription:
      "보호된 탭 {{count}}개의 보호를 모두 비활성화하시겠습니까?"
  },
  toasts: {
    updateFailed: "고정 상태를 업데이트하지 못했습니다.",
    unlockFailed: "탭 잠금을 해제하지 못했습니다.",
    unlockAllFailed: "탭 잠금을 모두 해제하지 못했습니다.",
    switchFailed: "탭으로 전환하지 못했습니다."
  },
  messages: {
    applyRuleFailed:
      "브라우저 보호 규칙을 적용할 수 없습니다. 사이트 접근 권한을 확인하세요.",
    saveStateFailed: "탭 보호 상태를 저장하지 못했습니다.",
    openTabFailed: "새 브라우저 탭을 열 수 없습니다.",
    applyRuleNewTabFailed:
      "보호 규칙을 적용할 수 없습니다. 사이트 권한을 확인하세요.",
    tabOpenedRuleFailed:
      "탭이 열렸지만 보호 규칙을 적용할 수 없습니다. 사이트 권한을 확인하세요.",
    persistNewTabFailed: "새 탭의 보호 상태를 저장하지 못했습니다.",
    navigateFailed: "보호된 탭을 이동하지 못했습니다.",
    entryNotFound: "보호된 탭 항목을 찾을 수 없습니다.",
    updateRuleFailed:
      "브라우저 보호 규칙을 업데이트할 수 없습니다. 사이트 접근 권한을 확인하세요.",
    saveUpdatedUrlFailed: "업데이트된 보호 URL을 저장하지 못했습니다.",
    unlockedTabs: "탭 {{count}}개의 잠금을 해제했습니다.",
    noProtectedTabs: "잠금을 해제할 보호된 탭이 없습니다.",
    unlockAllFailed: "모든 보호된 탭의 잠금을 해제하지 못했습니다.",
    updateProtectionFailed: "탭 보호를 업데이트하지 못했습니다.",
    cannotFreezeNonWeb: "웹 페이지가 아닌 탭은 고정할 수 없습니다."
  }
} as const
