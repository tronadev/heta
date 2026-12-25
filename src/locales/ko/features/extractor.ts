export const koExtractor = {
  title: "내보내기",
  capsule: {
    selected: "{{count}}개 선택됨",
    visible: {
      other: "표시된 탭 {{count}}개"
    }
  },
  toolbar: {
    selectAllVisible: "표시된 항목 모두 선택",
    refreshTabs: "탭 새로 고침",
    filterPlaceholder: "URL 필터..."
  },
  untitled: "제목 없음",
  empty: {
    title: "탭을 찾을 수 없습니다",
    noMatch: "\"{{query}}\"와(과) 일치하는 탭이 없습니다",
    noTabs: "현재 창에 탭이 없습니다."
  },
  footer: {
    formatLabel: "형식:",
    editFormat: "형식 편집",
    rowCount: {
      other: "{{count}}행"
    }
  },
  preview: {
    title: "추출 결과 미리보기",
    description: "현재 템플릿에 따라 서식이 지정된 탭 목록",
    countLabel: "행"
  },
  formatDialog: {
    title: "내보내기 형식 템플릿",
    description: "추출된 탭 행의 형식 패턴을 사용자 지정합니다",
    templateLabel: "형식 템플릿",
    templatePlaceholder: "<id>. <name> - <url>",
    insertParamsLabel: "매개변수 삽입",
    insertParamTitle: "클릭하여 {{param}} 삽입",
    livePreviewLabel: "실시간 미리보기 (처음 2개 항목)",
    previewPlaceholder: "미리보기를 보려면 유효한 형식 템플릿을 입력하세요",
    saveTemplate: "템플릿 저장",
    saveTemplateTitle: "템플릿 저장 (Ctrl+Enter)",
    invalidTemplate: "유효하지 않은 템플릿입니다.",
    params: {
      id: "순번 (1, 2, 3...)",
      idp: "0으로 채운 순번 (01, 02, 03...)",
      url: "탭의 전체 URL",
      urlo: "오리진 (scheme://host:port)",
      urlp: "URL 경로 (오리진 + 경로)",
      name: "페이지 제목"
    }
  },
  validation: {
    empty: "템플릿을 비워 둘 수 없습니다.",
    unsupportedParams: "지원되지 않는 매개변수: {{params}}"
  }
} as const
