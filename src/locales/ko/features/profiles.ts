export const koProfiles = {
  title: "프로필 관리",
  aboutTitle: "프로필 관리 기능 정보",
  header: {
    exportAllAria: "모든 프로필을 JSON으로 내보내기",
    exportEmptyTitle: "내보낼 프로필이 없습니다",
    importTitle: "JSON에서 프로필 가져오기"
  },
  capsule: {
    profiles: {
      other: "프로필 {{count}}개"
    }
  },
  card: {
    scopeCount: {
      other: "범위 {{count}}개"
    },
    includedScopesTitle: "포함된 범위:\n{{items}}",
    noScopesTitle: "포함된 범위 없음",
    saveAria: "현재 상태를 {{name}}에 저장",
    saveTitle: "현재 작업 공간을 이 프로필에 저장",
    reapplyAria: "활성 프로필 {{name}} 다시 적용",
    loadAria: "{{name}} 프로필 불러오기",
    reapplyTitle: "활성 프로필 (클릭하여 다시 적용)",
    loadTitle: "이 프로필 불러오기 / 활성화",
    moreOptionsAria: "{{name}} 추가 옵션"
  },
  scopes: {
    batchUrl: {
      label: "일괄 링크",
      description: "일괄 링크",
      summaryUrls: "일괄 링크 (URL {{count}}개)",
      summaryPattern: "일괄 링크 (패턴)"
    },
    extractor: {
      label: "URL 내보내기",
      description: "URL 내보내기"
    },
    blockSite: {
      label: "사이트 차단",
      description: "사이트 차단"
    },
    redirect: {
      label: "리디렉션 규칙",
      description: "리디렉션 규칙"
    },
    instances: {
      label: "세션",
      description: "세션 (저장된 작업 공간 및 탭)"
    },
    summaryCount: "{{label}} ({{count}})",
    summaryEmpty: "{{label}} (비어 있음 — 현재 항목 초기화)"
  },
  empty: {
    title: "사용 가능한 프로필이 없습니다",
    descriptionPrefix: "시작하려면 ",
    createHighlight: "+ 만들기",
    orText: " 또는 ",
    importHighlight: "가져오기",
    descriptionSuffix: "를 클릭하세요."
  },
  formDialog: {
    createTitle: "새 프로필 만들기",
    editTitle: "프로필 편집",
    createDescription:
      "원하는 범위를 선택하여 확장 프로그램 설정을 저장합니다",
    editDescription: "프로필 정보 및 포함 범위를 업데이트합니다",
    nameLabel: "프로필 이름",
    namePlaceholder: "예: 업무용 작업 공간, 개발 환경, 쇼핑",
    descriptionLabel: "설명",
    optionalLabel: "(선택 사항)",
    descriptionPlaceholder: "이 프로필에 대한 메모나 세부 정보...",
    includedScopesLabel: "포함된 범위",
    editScopesHint:
      "선택 해제한 범위는 제거되며, 새로 선택한 범위는 현재 작업 공간을 저장하고, 변경하지 않은 범위는 기존 스냅샷을 유지합니다.",
    createButton: "프로필 만들기",
    invalidName: "유효하지 않은 프로필 이름입니다.",
    selectAtLeastOneScope:
      "이 프로필에 포함할 범위를 최소 하나 이상 선택하세요.",
    createFailed: "프로필을 만들지 못했습니다.",
    updateFailed: "프로필을 업데이트하지 못했습니다."
  },
  infoDialog: {
    title: "프로필 관리 기능",
    description:
      "사용자 지정 확장 프로그램 설정을 저장, 불러오기 및 전환합니다",
    useful1: "현재 확장 프로그램 상태를 재사용 가능한 프로필로 저장",
    useful2: "업무, 학습, 리서치 등 목적에 따라 다른 설정으로 전환",
    useful3: "JSON 내보내기/가져오기를 통한 데이터 백업 및 복원",
    useful4:
      "저장할 범위(일괄, 내보내기, 차단, 리디렉션, 세션) 선택 구성",
    step1: "+ 만들기를 클릭해 범위를 지정한 새 프로필을 생성하세요",
    step2:
      "프로필 카드의 저장 버튼을 클릭해 현재 작업 공간의 스냅샷으로 업데이트하세요",
    step3:
      "불러오기 버튼을 클릭하면 선택되지 않은 항목은 덮어쓰지 않고 포함된 범위만 적용됩니다",
    step4:
      "옵션 메뉴(...)에서 정보/범위 편집, 내보내기 또는 삭제를 수행하세요",
    feature1:
      "세밀한 범위 선택: 일괄 URL, 내보내기, 사이트 차단, 리디렉션, 세션",
    feature2: "표준 JSON 백업 파일로 프로필 가져오기 및 내보내기",
    feature3: "빠른 동기화를 지원하는 활성 프로필 시각적 표시",
    feature4: "모든 변경 사항의 수정 시각 자동 기록"
  },
  confirm: {
    saveTitle: "\"{{name}}\" 프로필을 업데이트하시겠습니까?",
    saveDescription:
      "{{scopes}}의 저장된 스냅샷을 현재 작업 공간 상태로 덮어쓰시겠습니까?",
    saveConfirm: "스냅샷 저장",
    loadTitle: "\"{{name}}\" 프로필을 불러오시겠습니까?",
    loadDescription:
      "현재 작업 공간에서 다음 범위를 교체합니다: {{scopes}}. 선택되지 않은 범위는 그대로 유지됩니다.",
    loadConfirm: "프로필 불러오기",
    deleteTitle: "\"{{name}}\" 프로필을 삭제하시겠습니까?",
    deleteDescription:
      "\"{{name}}\" 프로필을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.",
    deleteConfirm: "프로필 삭제"
  },
  toasts: {
    imported: "프로필 {{count}}개를 가져왔습니다.",
    invalidJson: "유효하지 않은 프로필 JSON 파일입니다.",
    noProfilesToExport: "내보낼 프로필이 없습니다."
  },
  validation: {
    nameRequired: "프로필 이름은 필수입니다.",
    nameMinLength: "프로필 이름은 2자 이상이어야 합니다.",
    nameDuplicate: "이미 존재하는 프로필 이름입니다."
  },
  messages: {
    createdAndActivated: "\"{{name}}\" 프로필을 만들고 활성화했습니다.",
    notFound: "프로필을 찾을 수 없습니다.",
    updated: "\"{{name}}\" 프로필을 업데이트했습니다.",
    snapshotSaveFailed: "프로필 스냅샷을 업데이트하지 못했습니다.",
    snapshotSaved: "현재 작업 공간을 \"{{name}}\"에 저장했습니다.",
    applyStateFailed: "프로필 상태를 적용하지 못했습니다.",
    restoreInstancesFailed: "프로필 세션을 복원하지 못했습니다.",
    activated: "\"{{name}}\" 프로필을 활성화했습니다.",
    activateFailed: "프로필을 활성화하지 못했습니다.",
    deleteFailed: "프로필을 삭제하지 못했습니다.",
    deleted: "\"{{name}}\" 프로필을 삭제했습니다.",
    noValidProfilesInJson: "JSON 파일에서 유효한 프로필을 찾을 수 없습니다.",
    importSaveFailed: "가져온 프로필을 저장하지 못했습니다."
  },
  importPage: {
    documentTitle: "프로필 가져오기 - Heta",
    dropzoneAria: "JSON 파일 업로드",
    dropzoneHint:
      ".json 파일을 클릭해 선택하거나 여기에 끌어다 놓으세요. v1 및 v2 프로필 내보내기 형식을 모두 지원합니다."
  }
} as const
