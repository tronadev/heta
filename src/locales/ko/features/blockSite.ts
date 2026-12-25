export const koBlockSite = {
  title: "사이트 차단 관리",
  aboutTitle: "사이트 차단 기능 정보",
  addBar: {
    placeholder:
      "차단할 도메인 또는 URL (예: example.com, site.com/path)",
    bulkTitle: "여러 도메인 / URL 추가 (일괄 추가)",
    blockDomain: "도메인 차단",
    blockDomainDesc: "전체 도메인 차단 (*.site.com)",
    blockUrlPath: "URL 경로 차단",
    blockUrlPathDesc: "경로만 차단 (쿼리 제외)"
  },
  sort: {
    name: "이름",
    date: "수정일",
    status: "상태"
  },
  item: {
    selectAria: "{{domain}} 선택",
    saveEdit: "편집 저장",
    cancelEdit: "편집 취소",
    disableTitle: "이 도메인 차단 비활성화",
    enableTitle: "이 도메인 차단 활성화",
    editTitle: "도메인 편집",
    removeTitle: "도메인 제거"
  },
  empty: {
    title: "차단된 도메인이 없습니다",
    description: "위에서 도메인을 추가해 시작하세요.",
    noMatchTitle: "일치하는 도메인이 없습니다",
    noMatchDescription: "현재 상태 필터와 일치하는 도메인이 없습니다."
  },
  bulkDialog: {
    title: "여러 도메인 / URL 추가",
    description: "도메인 또는 URL 경로를 한 줄에 하나씩 붙여넣으세요",
    label: "도메인 및 URL 패턴 목록",
    hint: "중복되거나 유효하지 않은 항목은 자동으로 표시됩니다.",
    confirm: "도메인 추가",
    confirmTitle: "도메인 추가 (Ctrl+Enter)"
  },
  infoDialog: {
    title: "사이트 차단 기능",
    description: "브라우저 전체에서 특정 도메인 접근을 차단합니다",
    useful1: "광고 및 추적 도메인 차단",
    useful2: "집중을 방해하는 웹사이트 접근 방지",
    useful3: "집중할 수 있는 브라우징 환경 조성",
    useful4: "악성 또는 원치 않는 사이트 차단",
    step1: "위 입력란에 차단할 도메인을 추가하세요",
    step2: "변경 사항은 브라우저 차단 규칙에 자동으로 적용됩니다",
    step3: "브라우저가 해당 도메인으로의 연결을 능동적으로 차단합니다",
    step4: "수신 및 발신 요청이 모두 차단됩니다",
    feature1:
      "기본 도메인 및 모든 하위 도메인 차단 (예: example.com 차단 시 www.example.com도 차단)",
    feature2: "모든 리소스 유형 차단 (페이지, 스크립트, 이미지 등)",
    feature3: "차단 목록에서 도메인 편집, 켜기/끄기, 제거",
    feature4: "여러 도메인을 일괄 선택하여 한 번에 관리"
  },
  confirm: {
    removeTitle: "차단된 도메인을 제거하시겠습니까?",
    removeDescription:
      "\"{{domain}}\"의 차단을 해제하고 제거하시겠습니까?",
    disableSelectedTitle: "선택한 도메인 {{count}}개를 비활성화하시겠습니까?",
    disableSelectedDescription:
      "현재 활성 상태인 선택한 도메인 {{count}}개의 차단을 일시 중지합니다.",
    enableSelectedTitle: "선택한 도메인 {{count}}개를 활성화하시겠습니까?",
    enableSelectedDescription:
      "일시 중지된 선택한 도메인 {{count}}개의 차단을 다시 활성화합니다.",
    deleteSelectedTitle: "선택한 도메인 {{count}}개를 제거하시겠습니까?",
    deleteSelectedDescription:
      "선택한 도메인 {{count}}개를 차단 목록에서 제거하고 정상 접근을 복원합니다."
  },
  toasts: {
    invalidPattern: "유효하지 않은 도메인 또는 URL 패턴입니다.",
    invalidDomain: "유효하지 않은 도메인입니다.",
    invalidActiveTab: "현재 탭이 유효한 HTTP URL이 아닙니다.",
    extractDomainFailed: "현재 탭에서 도메인을 추출하지 못했습니다.",
    extractPathFailed: "현재 탭에서 URL 경로를 추출하지 못했습니다.",
    blockedDomain: "\"{{domain}}\" 도메인을 차단했습니다.",
    blockedPath: "\"{{path}}\" URL 경로를 차단했습니다.",
    noValidDomains: "유효한 도메인이 입력되지 않았습니다.",
    bulkAddedAll: {
      other: "도메인 {{count}}개를 차단했습니다."
    },
    bulkAddedPartial: {
      other: "{{count}}개 차단됨 · {{skipped}}."
    },
    bulkAddedNone: "차단된 도메인이 없습니다: {{skipped}}."
  },
  validation: {
    empty: "입력값을 비워 둘 수 없습니다.",
    invalidHost: "URL 패턴의 도메인/호스트가 유효하지 않습니다.",
    minSegments: "도메인은 최소 두 개 이상의 구간이 있어야 합니다(예: example.com).",
    invalidFormat: "도메인 형식이 올바르지 않습니다.",
    duplicate: "이미 차단된 도메인 또는 패턴입니다."
  }
} as const
