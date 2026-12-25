export const koRedirect = {
  title: "리디렉션 관리",
  aboutTitle: "리디렉션 기능 정보",
  addBar: {
    fromPlaceholder: "원본 패턴 (예: *.ads.com)",
    toPlaceholder: "대상 URL (예: google.com)",
    preservePathAria: "경로 및 쿼리 유지",
    preservePathOn: "경로, 쿼리 및 해시 유지: 켜짐",
    preservePathOff: "경로, 쿼리 및 해시 유지: 꺼짐",
    bulkTitle: "여러 리디렉션 규칙 추가 (일괄 추가)"
  },
  sort: {
    source: "원본 URL",
    target: "대상 URL",
    date: "수정일",
    status: "상태"
  },
  item: {
    fromPlaceholder: "원본 패턴",
    toPlaceholder: "대상 URL",
    selectAria: "{{url}} 선택",
    keepPathBadge: "경로 유지",
    preservePathOnAria: "{{url}}의 경로 유지 비활성화",
    preservePathOffAria: "{{url}}의 경로 유지 활성화",
    preservePathOnTitle: "경로, 쿼리 및 해시 유지: 켜짐 (클릭하여 끄기)",
    preservePathOffTitle: "경로, 쿼리 및 해시 유지: 꺼짐 (클릭하여 켜기)",
    saveEdit: "편집 저장",
    cancelEdit: "편집 취소",
    disableTitle: "이 리디렉션 규칙 비활성화",
    enableTitle: "이 리디렉션 규칙 활성화",
    editTitle: "규칙 편집",
    removeTitle: "규칙 제거"
  },
  empty: {
    title: "리디렉션 규칙이 없습니다",
    description: "위에서 리디렉션 패턴을 추가해 시작하세요.",
    noMatchTitle: "일치하는 리디렉션 규칙이 없습니다",
    noMatchDescription: "현재 상태 필터와 일치하는 리디렉션 규칙이 없습니다."
  },
  bulkDialog: {
    title: "여러 리디렉션 규칙 추가",
    description:
      "각 리디렉션 규칙을 새 줄에 입력하세요(원본 URL과 대상 URL을 공백으로 구분)",
    label: "규칙 목록 (원본URL 대상URL)",
    hint: "팁: http:// 또는 https://가 없는 대상 URL에는 자동으로 https://가 붙습니다.",
    keepPath: "경로 및 쿼리 유지",
    confirm: "규칙 추가",
    confirmTitle: "규칙 추가 (Ctrl+Enter)"
  },
  infoDialog: {
    title: "리디렉션 관리 기능",
    description:
      "특정 URL 패턴의 요청을 다른 URL로 자동 리디렉션합니다",
    useful1: "이전 도메인을 새 주소로 리디렉션",
    useful2: "광고나 추적기를 빈 페이지로 리디렉션하여 차단",
    useful3: "자주 방문하는 페이지용 사용자 지정 단축 URL 만들기",
    useful4: "추적 URL을 개인정보 보호 친화적 대안으로 리디렉션",
    step1: "원본 URL 패턴을 입력하세요(* 와일드카드 지원)",
    step2:
      "대상 URL을 입력하세요(프로토콜 생략 시 https:// 자동 추가)",
    step3: "+ 추가 버튼을 클릭하거나 Enter 키를 누르세요",
    step4: "변경 사항은 브라우저 네트워크 규칙에 자동 동기화됩니다",
    feature1:
      "와일드카드 패턴 지원 (*.example.com 또는 example.com)",
    feature2: "여러 리디렉션 규칙 한 번에 일괄 추가",
    feature3: "규칙별 인라인 편집 및 활성화/비활성화 전환",
    feature4: "Declarative Net Request와 즉시 자동 동기화"
  },
  confirm: {
    removeTitle: "리디렉션 규칙을 제거하시겠습니까?",
    removeDescription:
      "\"{{fromUrl}}\"에서 \"{{toUrl}}\"(으)로 가는 규칙을 제거하시겠습니까?",
    disableSelectedTitle: "선택한 리디렉션 규칙 {{count}}개를 비활성화하시겠습니까?",
    disableSelectedDescription:
      "현재 활성 상태인 선택한 규칙 {{count}}개의 리디렉션을 일시 중지합니다.",
    enableSelectedTitle: "선택한 리디렉션 규칙 {{count}}개를 활성화하시겠습니까?",
    enableSelectedDescription:
      "일시 중지된 선택한 규칙 {{count}}개의 리디렉션을 다시 활성화합니다.",
    deleteSelectedTitle: "선택한 리디렉션 규칙 {{count}}개를 제거하시겠습니까?",
    deleteSelectedDescription:
      "선택한 리디렉션 규칙 {{count}}개를 설정에서 제거합니다."
  },
  toasts: {
    emptySource: "원본 URL을 입력하세요.",
    emptyTarget: "대상 URL을 입력하세요.",
    invalidRule: "유효하지 않은 규칙입니다.",
    noValidRules: "유효한 리디렉션 규칙이 입력되지 않았습니다.",
    bulkAddedAll: {
      other: "리디렉션 규칙 {{count}}개를 추가했습니다."
    },
    bulkAddedPartial: {
      other: "{{count}}개 추가됨 · {{skipped}}."
    },
    bulkAddedNone: "추가된 리디렉션 규칙이 없습니다: {{skipped}}."
  },
  validation: {
    emptySource: "원본 URL을 입력하세요.",
    emptyTarget: "대상 URL을 입력하세요.",
    minSegments: "원본 URL 패턴에는 최소 두 개 이상의 구간이 있어야 합니다.",
    invalidSourceFormat: "원본 URL 패턴 형식이 올바르지 않습니다.",
    invalidTargetUrl: "대상 URL이 유효하지 않습니다.",
    duplicate: "이미 존재하는 리디렉션 규칙입니다."
  }
} as const
