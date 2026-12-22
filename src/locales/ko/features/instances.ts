export const koInstances = {
  title: "세션 관리",
  aboutTitle: "세션 기능 정보",
  capsule: {
    instances: {
      other: "세션 {{count}}개"
    },
    tabs: {
      other: "탭 {{count}}개"
    },
    groups: {
      other: "그룹 {{count}}개"
    },
    clickToView: "클릭하여 보기",
    empty: "이 세션에 저장된 탭이 없습니다.",
    untitledGroup: "제목 없는 그룹",
    more: "... 외 {{count}}개"
  },
  card: {
    linkedTitle: "브라우저 우클릭 컨텍스트 메뉴에 연결됨",
    recentlySavedTitle: "가장 최근에 저장됨",
    recentlyOpenedTitle: "가장 최근에 열림",
    addTabTitle: "현재 탭 추가 (탭 유지)",
    pushTabTitle: "현재 탭 넣기 (추가 후 브라우저 탭 닫기)",
    popTabTitle: "탭 꺼내기 (맨 위 탭 열기 및 세션에서 제거)",
    saveTabsTitle:
      "현재 창의 모든 탭과 그룹을 이 세션에 저장",
    openTabsTitle: "이 세션의 탭 열기",
    openInBatch: "일괄 링크에서 열기",
    linkMenu: "컨텍스트 메뉴 연결",
    unlinkMenu: "메뉴 연결 해제",
    empty: "비우기"
  },
  empty: {
    title: "저장된 세션이 없습니다",
    descriptionPrefix: "먼저 ",
    descriptionHighlight: "+ 만들기",
    descriptionSuffix: "를 클릭하여 현재 작업 공간을 스냅샷으로 저장하세요."
  },
  formDialog: {
    createTitle: "새 세션 만들기",
    editTitle: "세션 편집",
    createDescription: "작업 공간 탭을 재사용 가능한 스냅샷으로 저장합니다",
    editDescription: "세션 이름, 색상 태그 및 아이콘을 변경합니다",
    nameLabel: "세션 이름",
    namePlaceholder: "예: 리서치, 업무 프로젝트, 데일리 읽기",
    colorLabel: "색상 태그",
    iconLabel: "아이콘",
    withCurrentTabs: "현재 열린 탭 및 그룹을 포함해 만들기",
    createButton: "세션 만들기",
    invalidName: "유효하지 않은 세션 이름입니다.",
    createFailed: "세션을 만들지 못했습니다.",
    updateFailed: "세션을 업데이트하지 못했습니다."
  },
  openDialog: {
    title: "\"{{name}}\" 열기",
    titleFallback: "세션 열기",
    description: "{{summary}} 복원 방식을 선택하세요",
    descriptionFallback: "열기 모드 선택",
    tabGroupsUnsupported:
      "이 브라우저 버전에서는 탭 그룹 API를 지원하지 않습니다.",
    flattenGroups: {
      other: "저장된 그룹 {{count}}개를 하나로 병합합니다."
    },
    confirm: "탭 열기",
    modes: {
      append: {
        label: "이어 열기",
        description: "저장된 탭을 현재 창에 추가합니다(그룹 유지)."
      },
      replace: {
        label: "모두 바꾸기",
        description: "현재 창의 고정되지 않은 탭을 교체합니다(고정 탭 유지)."
      },
      group: {
        label: "새 탭 그룹",
        description: "모든 탭을 세션 이름의 새 그룹 하나에 엽니다."
      },
      newWindow: {
        label: "새 창",
        description: "새 창에서 탭을 엽니다(저장된 그룹 유지)."
      }
    }
  },
  selectDialog: {
    title: "기존 세션에 추가",
    description: "URL {{count}}개를 추가할 세션을 선택하세요",
    noInstances: "세션이 없습니다. 먼저 새 세션을 만들어 주세요.",
    tabCount: "탭 {{count}}개"
  },
  preview: {
    title: "세션: {{name}}",
    titleFallback: "탭",
    description: "\"{{name}}\" 안에 저장된 탭",
    instanceFallback: "세션",
    countLabel: "탭"
  },
  infoDialog: {
    title: "세션 관리 기능",
    description: "여러 탭 작업 공간을 생성, 저장 및 복원합니다",
    useful1: "프로젝트, 주제 또는 워크플로별 정리",
    useful2: "서로 다른 탭 묶음 간 빠른 전환",
    useful3: "특정 탭 구성 저장 및 복원",
    useful4: "여러 브라우저 세션의 효율적인 관리",
    step1: "+ 만들기를 클릭해 새 탭 세션을 생성하세요",
    step2:
      "저장을 사용해 현재 열린 탭과 탭 그룹을 세션 스냅샷으로 저장하세요",
    step3:
      "열기를 사용해 이어 열기, 모두 바꾸기, 새 탭 그룹(그룹 병합) 또는 새 창으로 복원하세요",
    step4: "언제든지 세션을 삭제하거나 관리할 수 있습니다",
    feature1: "탭 그룹 제목, 색상 및 접힘 상태 보존",
    feature2: "쉬운 구분을 위한 색상 태그 및 사용자 지정 아이콘",
    feature3: "세션별 탭 및 그룹 수 미리보기",
    feature4: "최근 저장 및 최근 열림 세션 배지 표시",
    feature5: "마지막으로 선택한 열기 모드 자동 기억"
  },
  confirm: {
    overwriteTitle: "\"{{name}}\"에 덮어쓰시겠습니까?",
    overwriteDescription:
      "\"{{name}}\"에 저장된 탭 {{count}}개를 현재 창의 탭 및 탭 그룹으로 교체합니다.",
    overwriteConfirm: "저장 및 덮어쓰기",
    deleteTitle: "\"{{name}}\" 세션을 삭제하시겠습니까?",
    deleteDescription:
      "이 세션과 안에 저장된 탭 {{count}}개가 영구적으로 삭제됩니다.",
    deleteWarning:
      "이 작업 공간 세션에 저장된 탭 {{count}}개가 모두 영구적으로 제거됩니다.",
    deleteConfirm: "세션 삭제",
    openInBatchTitle: "일괄 링크에서 여시겠습니까?",
    openInBatchDescription:
      "\"{{name}}\"의 URL {{count}}개를 모두 일괄 링크로 불러와 일괄 탭으로 전환하시겠습니까?",
    openInBatchConfirm: "일괄 링크에서 열기",
    emptyTitle: "\"{{name}}\"의 탭을 비우시겠습니까?",
    emptyDescription:
      "이 세션에 저장된 탭 {{count}}개를 모두 지웁니다. 세션 자체는 삭제되지 않습니다.",
    emptyConfirm: "세션 비우기"
  },
  toasts: {
    noSavedTabs: "\"{{name}}\" 세션에 저장된 탭이 없습니다.",
    noTabsForBatch: "\"{{name}}\"에 일괄 링크로 열 탭이 없습니다.",
    alreadyEmpty: "\"{{name}}\" 세션은 이미 비어 있습니다.",
    updateFailed: "세션을 업데이트하지 못했습니다."
  },
  validation: {
    nameRequired: "세션 이름은 필수입니다.",
    nameMinLength: "세션 이름은 2자 이상이어야 합니다."
  },
  messages: {
    created: "\"{{name}}\" 세션을 만들었습니다.",
    createFailed: "세션을 만들지 못했습니다.",
    noTabsToSave: "저장할 수 있는 탭이 없습니다.",
    notFound: "세션을 찾을 수 없습니다.",
    saveFailed: "세션을 저장하지 못했습니다.",
    savedTabs: "탭 {{count}}개를 저장했습니다.",
    savedTabsWithGroups: "탭 {{count}}개(그룹 {{groupCount}}개)를 저장했습니다.",
    noTabs: "이 세션에 탭이 없습니다.",
    openFailed: "탭을 열지 못했습니다.",
    openedAppend: "탭 {{count}}개를 이어 열었습니다.",
    openedReplace: "작업 공간을 탭 {{count}}개로 교체했습니다.",
    openedGroup: "새 탭 그룹에 탭 {{count}}개를 열었습니다.",
    openedNewWindow: "새 창에서 탭 {{count}}개를 열었습니다.",
    noValidActiveTab: "활성화된 유효한 웹 탭이 없습니다.",
    updateFailed: "세션을 업데이트하지 못했습니다.",
    pushedTab: "탭을 \"{{name}}\"에 넣었습니다.",
    addedTab: "탭을 \"{{name}}\"에 추가했습니다.",
    noValidUrls: "추가할 유효한 URL이 없습니다.",
    addedUrls: "URL {{count}}개를 \"{{name}}\"에 추가했습니다.",
    noTabsToPop: "세션에서 꺼낼 탭이 없습니다.",
    poppedTab: "\"{{title}}\" 탭을 꺼냈습니다.",
    emptyFailed: "세션을 비우지 못했습니다.",
    emptiedTabs: "\"{{name}}\"의 모든 탭을 비웠습니다.",
    deleteFailed: "세션을 삭제하지 못했습니다.",
    deleted: "\"{{name}}\" 세션을 삭제했습니다.",
    unlinkedMenu: "\"{{name}}\"의 컨텍스트 메뉴 연결을 해제했습니다.",
    unlinkedMenuGeneric: "세션의 컨텍스트 메뉴 연결을 해제했습니다.",
    linkedMenu: "\"{{name}}\"을(를) 브라우저 컨텍스트 메뉴에 연결했습니다!",
    linkedMenuGeneric: "세션을 브라우저 컨텍스트 메뉴에 연결했습니다!"
  }
} as const
