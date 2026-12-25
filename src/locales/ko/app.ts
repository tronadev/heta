export const koApp = {
  brand: "Heta",
  slogan: "탭 도우미",
  name: "Heta - 탭 도우미",
  description:
    "하나의 작업 공간에서 탭 세션과 URL을 관리하고, 사용자 규칙으로 열기·내보내기·정리·보호·경로 지정을 수행하세요.",
  aboutSubtitle: "탭 도우미 및 작업 공간 정리 도구",
  modes: {
    workspace: "작업 공간",
    activeTab: "현재 탭",
    switchTo: "{{mode}}(으)로 전환",
    switchToWorkspaceHint: "작업 공간으로 전환 (1)",
    switchToActiveTabHint: "현재 탭으로 전환 (2)"
  },
  tabs: {
    "batch-url": "일괄",
    extractor: "내보내기",
    "block-site": "차단",
    redirect: "리디렉션",
    instance: "세션",
    profiles: "프로필",
    "freeze-tab": "동결",
    "url-editor": "URL 편집"
  },
  toolbar: {
    shortcuts: "키보드 단축키",
    settings: "확장 프로그램 설정",
    about: "Heta 정보"
  },
  donate: {
    title: "프로젝트 후원하기",
    comingSoon: "링크 준비 중",
    buyMeACoffee: "Buy Me a Coffee",
    githubSponsors: "GitHub Sponsors",
    vietqr: "VietQR (VN Bank)",
    authorPage: "개발자 후원 페이지"
  },
  about: {
    author: "개발자:",
    license: "라이선스:",
    linksTitle: "링크 및 법적 고지",
    sourceCode: "GitHub",
    changelog: "변경 로그",
    viewChangelog: "변경 로그 보기",
    permissionsTitle: "권한",
    permissionsOptional: "선택",
    permissionsHosts: "호스트 액세스:",
    homePage: "홈페이지",
    terms: "이용약관",
    privacy: "개인정보 처리방침",
    attributionsTitle: "오픈 소스 고지",
    libraryCount: {
      other: "라이브러리 {{count}}개"
    }
  },
  shortcuts: {
    title: "키보드 단축키",
    description: "팝업 탐색 및 전역 확장 프로그램 단축키",
    tabs: {
      popup: "팝업",
      extension: "확장 프로그램"
    },
    popup: {
      switchWorkspace: {
        title: "작업 공간으로 전환",
        description:
          "작업 공간 도구 그룹으로 전환 (일괄, 내보내기, 차단, 리디렉션, 세션, 프로필)"
      },
      switchActiveTab: {
        title: "현재 탭으로 전환",
        description: "현재 탭 도구 그룹으로 전환 (동결, URL 편집)"
      },
      prevTab: {
        title: "이전 탭",
        description: "현재 모드의 이전 탭으로 이동"
      },
      nextTab: {
        title: "다음 탭",
        description: "현재 모드의 다음 탭으로 이동"
      },
      closeDialog: {
        title: "대화상자 닫기",
        description: "열린 대화상자나 모달을 빠르게 닫기"
      }
    },
    extension: {
      openPopup: {
        title: "Heta 팝업 열기",
        description: "어디서나 Heta - 탭 도우미 팝업 열기"
      },
      toggleFreeze: {
        title: "동결 전환 (현재 탭)",
        description:
          "현재 활성화된 http/https 탭의 동결 보호를 켜거나 끄기"
      },
      fallbackDescription: "브라우저 확장 프로그램 명령",
      loading: "브라우저 단축키 불러오는 중...",
      empty: "이 브라우저에 등록된 확장 프로그램 단축키가 없습니다.",
      customize: "사용자 지정",
      footerDefault: "브라우저 설정에서 전역 단축키를 변경할 수 있습니다.",
      footerFirefoxManual: "about:addons -> 확장 프로그램 단축키 관리를 여세요.",
      footerChromiumManual: "브라우저에서 {{url}}을(를) 여세요."
    }
  },
  settings: {
    title: "설정",
    description: "테마, 언어 및 컨텍스트 메뉴 환경설정",
    appearance: {
      title: "화면",
      themeLabel: "테마",
      themeDescription: "시스템 테마를 따르거나 직접 지정",
      themes: {
        system: "시스템",
        light: "라이트",
        dark: "다크"
      },
      languageLabel: "언어",
      languageDescription: "브라우저 언어를 따르거나 직접 선택",
      languageAuto: "자동 ({{language}})"
    },
    contextMenu: {
      title: "컨텍스트 메뉴",
      modes: {
        cascading: "계층형",
        flat: "단순형",
        hidden: "숨김"
      },
      linkedInstance: {
        label: "연결된 세션",
        description: "탭 추가, 넣기, 꺼내기 작업"
      },
      protectCurrentTab: {
        label: "현재 탭 보호",
        description: "동결, 리디렉션 방지, 보호 해제"
      },
      openUrl: {
        label: "보호된 탭으로 링크 열기",
        description: "링크 및 미디어에서 표시"
      },
      openSelection: {
        label: "보호된 탭으로 선택 항목 열기",
        description: "선택한 텍스트에서 표시"
      }
    },
    redirect: {
      title: "리디렉션",
      badgeLabel: "리디렉션 시 임시 배지 표시",
      badgeDescription:
        "리디렉션 규칙이 실행될 때 확장 프로그램 아이콘에 배지를 잠깐 표시합니다."
    },
    diagnostics: {
      title: "진단",
      urlInfoLabel: "컨텍스트 메뉴에 감지된 URL 정보 표시",
      urlInfoDescription:
        "\"Heta 도우미 열기\" 아래에 감지된 대상 및 선택된 URL을 보여주는 2개 항목을 추가합니다(최대 {{maxLength}}자)."
    }
  }
} as const
