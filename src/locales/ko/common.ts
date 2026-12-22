export const koCommon = {
  actions: {
    add: "추가",
    addMultiple: "여러 개 추가",
    apply: "적용",
    back: "뒤로",
    cancel: "취소",
    clear: "지우기",
    clearAll: "모두 지우기",
    close: "닫기",
    confirm: "확인",
    continue: "계속",
    copy: "복사",
    copyAll: "모두 복사",
    copied: "복사됨!",
    copiedUrl: "URL 복사됨",
    create: "만들기",
    delete: "삭제",
    deleteSelected: "선택 항목 삭제",
    deleteSelectedConfirm: "선택 항목 삭제",
    disableSelected: "선택 항목 비활성화",
    disableSelectedConfirm: "선택 항목 비활성화",
    download: "다운로드",
    edit: "편집",
    enableSelected: "선택 항목 활성화",
    enableSelectedConfirm: "선택 항목 활성화",
    export: "내보내기",
    import: "가져오기",
    load: "불러오기",
    moreOptions: "더 보기",
    open: "열기",
    refresh: "새로 고침",
    remove: "제거",
    reset: "초기화",
    resetFilter: "필터 초기화",
    save: "저장",
    saveChanges: "변경 사항 저장",
    selectAll: "모두 선택",
    show: "표시",
    unpin: "고정 해제"
  },
  states: {
    adding: "추가 중...",
    creating: "생성 중...",
    loading: "불러오는 중...",
    opening: "여는 중...",
    saving: "저장 중...",
    modifiedAt: "수정일: {{date}}",
    none: "(없음)"
  },
  bulk: {
    actions: "일괄 작업",
    actionsCount: "일괄 작업 ({{count}})",
    selectAll: "모두 선택",
    clearSelection: "선택 해제",
    invertSelection: "선택 반전",
    duplicates: {
      other: "중복 {{count}}개"
    },
    invalid: "유효하지 않음 {{count}}개",
    addedAll: "{{entity}} {{count}}개 {{action}}.",
    addedPartial: "{{count}}개 {{action}} · {{skipped}}.",
    addedNone: "추가된 {{entity}} 없음: {{skipped}}."
  },
  sortFilter: {
    label: "정렬 및 필터",
    sortBy: "정렬 기준",
    status: "상태",
    reset: "초기화",
    asc: "오름차순",
    desc: "내림차순",
    all: "전체",
    active: "활성",
    disabled: "비활성",
    paused: "일시 중지",
    oldest: "오래된 순",
    newest: "최신 순",
    aToZ: "A–Z",
    zToA: "Z–A"
  },
  modal: {
    close: "닫기",
    closeWithKey: "닫기 (`)",
    closeWithKeys: "닫기 (` 또는 Esc)"
  },
  dialog: {
    usefulFor: "활용 예시:",
    howToUse: "사용 방법:",
    features: "기능:",
    keyFeatures: "주요 기능:"
  },
  counts: {
    selected: "{{count}}개 선택됨",
    active: "{{count}}개 활성",
    total: "총 {{count}}개"
  },
  preview: {
    noItems: "표시할 항목이 없습니다."
  }
} as const
