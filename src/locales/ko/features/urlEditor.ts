export const koUrlEditor = {
  title: "URL 편집기",
  aboutTitle: "URL 편집기 기능 정보",
  capsule: {
    params: {
      other: "쿼리 매개변수 {{count}}개"
    }
  },
  header: {
    clean: "정리",
    cleanCount: "정리 ({{count}})",
    cleanTooltip: "URL 정리 — {{actions}}{{rules}}",
    unwrapAction: "{{rule}} 해제",
    cleanPathAction: "추적 경로 정리",
    removeParamsAction: {
      other: "추적 매개변수 {{count}}개 제거"
    },
    reloadTitle: "현재 탭에서 URL 다시 불러오기",
    reloadedTitle: "URL 다시 불러옴"
  },
  form: {
    currentUrl: "현재 URL",
    currentUrlPlaceholder: "https://example.com/path?query=1#section",
    scheme: "스킴",
    schemePlaceholder: "https",
    host: "호스트",
    hostPlaceholder: "example.com",
    port: "포트",
    portPlaceholder: "443",
    path: "경로",
    pathPlaceholder: "/path/to/resource",
    fragment: "프래그먼트",
    fragmentPlaceholder: "section-name"
  },
  queryParams: {
    title: "쿼리 매개변수",
    clearAll: "모두 지우기",
    clearAllTitle: "모든 쿼리 매개변수 지우기",
    addParameter: "매개변수 추가",
    keyPlaceholder: "키",
    valuePlaceholder: "값",
    keyAria: "매개변수 {{index}} 키",
    valueAria: "매개변수 {{index}} 값",
    removeAria: "{{name}} 매개변수 제거",
    removeTitle: "매개변수 제거",
    empty: "쿼리 매개변수가 없습니다. \"매개변수 추가\"를 클릭해 추가하세요."
  },
  preview: {
    title: "미리보기",
    unpin: "고정 해제",
    pinToBottom: "하단에 고정",
    unpinTitle: "하단 미리보기 고정 해제",
    pinTitle: "미리보기를 하단에 고정",
    empty: "미리보기를 표시할 수 없습니다"
  },
  footer: {
    copyPreview: "미리보기 복사",
    applyToTab: "탭에 적용",
    applyTitle: "현재 탭에 적용 (Ctrl+Enter)"
  },
  infoDialog: {
    title: "URL 편집기 기능",
    description:
      "URL 분해, 추적 매개변수 정리, 구성 요소 편집 및 URL 재구성",
    useful1: "스킴 — 프로토콜 (https, http)",
    useful2: "호스트 — 도메인 이름 또는 IP 주소 (example.com)",
    useful3: "포트 — 선택적 포트 번호 (예: 443, 8080)",
    useful4: "경로 — 리소스 경로 (예: /app/dashboard)",
    useful5: "쿼리 매개변수 — 행 단위로 편집하는 키/값 쌍",
    useful6: "프래그먼트 — # 뒤의 앵커 부분",
    step1:
      "현재 URL에 전체 URL을 입력/붙여넣거나 아래 구성 요소를 직접 수정하세요",
    step2:
      "추적 매개변수나 리디렉션 래퍼가 감지되면 헤더의 정리를 클릭해 제거하세요",
    step3: "개별 쿼리 매개변수(키 및 값)를 추가/제거/편집하세요",
    step4:
      "Ctrl + Enter(또는 Cmd + Enter)를 눌러 현재 탭에 즉시 적용하세요",
    step5: "미리보기 복사로 완성된 URL을 클립보드에 복사하세요",
    feature1: "열 때 현재 활성 탭 URL 자동 감지 및 불러오기",
    feature2:
      "현재 URL을 편집 가능한 구성 요소로 즉시 파싱하고 실시간 미리보기 제공",
    feature3:
      "전역 추적 매개변수 및 주요 사이트(Google, YouTube, Amazon, Shopee, Facebook, X, TikTok, Reddit 등)용 조건부 URL 정리 버튼",
    feature4:
      "보호된 탭에 URL 적용 시 고정 기능과 자동 연동",
    feature5:
      "즉시 클립보드 복사 및 탭 이동이 가능한 고정 작업 바"
  },
  confirm: {
    clearTitle: "모든 매개변수를 지우시겠습니까?",
    clearDescription: {
      other: "쿼리 매개변수 {{count}}개를 모두 제거하시겠습니까? 이 작업은 되돌릴 수 없습니다."
    },
    clearConfirm: "모두 지우기"
  },
  toasts: {
    noActiveTabReload: "다시 불러올 현재 탭 URL이 없습니다.",
    cleaned: "URL 정리됨: {{details}}.",
    cleanedUnwrap: "{{rule}} 해제됨",
    cleanedPath: "경로 정리됨",
    cleanedParams: {
      other: "추적 매개변수 {{count}}개 제거됨"
    },
    pinSaveFailed: "미리보기 고정 설정을 저장하지 못했습니다.",
    copyFailed: "URL을 복사하지 못했습니다."
  },
  validation: {
    invalidCurrentUrl:
      "스킴을 포함한 유효한 전체 URL을 입력하세요(예: https://example.com).",
    decomposeFailed:
      "현재 탭의 URL을 표준 구성 요소로 분해할 수 없습니다.",
    invalidScheme:
      "스킴은 영문자로 시작하고 유효한 URL 문자를 사용해야 합니다.",
    blockedScheme: "보안상의 이유로 \"{{scheme}}:\" 스킴은 차단됩니다.",
    hostRequired: "호스트는 필수입니다.",
    invalidHostChars:
      "호스트에는 공백, 슬래시 또는 스킴 접두사를 포함할 수 없습니다.",
    portNotSupported: "\"{{scheme}}:\" URL에서는 포트가 지원되지 않습니다.",
    invalidPortRange: "포트는 1에서 65535 사이의 숫자여야 합니다.",
    invalidSyntax: "호스트 또는 URL 구문이 유효하지 않습니다.",
    enterValidUrl: "적용할 유효한 URL을 입력하세요."
  },
  messages: {
    invalidUrl: "유효한 URL을 입력하세요.",
    noActiveTab: "사용 가능한 현재 탭이 없습니다.",
    unlockBeforeNonHttp:
      "HTTP가 아닌 URL로 이동하기 전에 이 탭의 고정 보호를 해제하세요.",
    updateFreezeFailed: "고정 보호 URL을 업데이트하지 못했습니다.",
    appliedAndUpdatedFreeze: "적용하고 고정 보호 URL을 업데이트했습니다.",
    applyFailed: "현재 탭에 URL을 적용하지 못했습니다.",
    applied: "현재 탭에 적용했습니다."
  }
} as const
