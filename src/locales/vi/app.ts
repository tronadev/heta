export const viApp = {
  brand: "Heta",
  slogan: "Trợ lý Tab",
  name: "Heta - Trợ lý Tab",
  description:
    "Quản lý phiên tab và URL trong một không gian làm việc: mở, xuất, sắp xếp, bảo vệ và điều hướng tab theo quy tắc riêng.",
  aboutSubtitle: "Trợ lý Tab & Quản lý không gian làm việc",
  modes: {
    workspace: "Không gian",
    activeTab: "Tab hiện tại",
    switchTo: "Chuyển sang {{mode}}",
    switchToWorkspaceHint: "Chuyển sang Không gian (1)",
    switchToActiveTabHint: "Chuyển sang Tab hiện tại (2)"
  },
  tabs: {
    "batch-url": "Mở loạt",
    extractor: "Trích xuất",
    "block-site": "Chặn trang",
    redirect: "Chuyển hướng",
    instance: "Phiên",
    profiles: "Hồ sơ",
    "freeze-tab": "Đóng băng",
    "url-editor": "Sửa URL"
  },
  toolbar: {
    shortcuts: "Phím tắt",
    settings: "Cài đặt tiện ích",
    about: "Giới thiệu Heta"
  },
  donate: {
    title: "Ủng hộ dự án",
    comingSoon: "Sắp có liên kết",
    buyMeACoffee: "Buy Me a Coffee",
    githubSponsors: "GitHub Sponsors",
    vietqr: "VietQR (Ngân hàng VN)",
    authorPage: "Trang ủng hộ tác giả"
  },
  about: {
    author: "Tác giả:",
    license: "Giấy phép:",
    linksTitle: "Liên kết & Pháp lý",
    sourceCode: "GitHub",
    changelog: "Nhật ký thay đổi",
    viewChangelog: "Xem nhật ký thay đổi",
    permissionsTitle: "Quyền truy cập",
    permissionsOptional: "tùy chọn",
    permissionsHosts: "Quyền trang web:",
    homePage: "Trang chủ",
    terms: "Điều khoản dịch vụ",
    privacy: "Chính sách bảo mật",
    attributionsTitle: "Thư viện mã nguồn mở",
    libraryCount: {
      other: "{{count}} thư viện"
    }
  },
  shortcuts: {
    title: "Phím tắt",
    description: "Phím tắt điều hướng popup và phím tắt toàn cục của tiện ích",
    tabs: {
      popup: "Trong popup",
      extension: "Tiện ích"
    },
    popup: {
      switchWorkspace: {
        title: "Chuyển sang Không gian",
        description:
          "Chuyển sang nhóm công cụ Không gian (Mở loạt, Trích xuất, Chặn trang, Chuyển hướng, Phiên, Hồ sơ)"
      },
      switchActiveTab: {
        title: "Chuyển sang Tab hiện tại",
        description:
          "Chuyển sang nhóm công cụ Tab hiện tại (Đóng băng, Sửa URL)"
      },
      prevTab: {
        title: "Tab trước",
        description: "Di chuyển đến tab trước trong chế độ hiện tại"
      },
      nextTab: {
        title: "Tab tiếp",
        description: "Di chuyển đến tab kế tiếp trong chế độ hiện tại"
      },
      closeDialog: {
        title: "Đóng hộp thoại",
        description: "Đóng nhanh các hộp thoại hoặc cửa sổ đang mở"
      }
    },
    extension: {
      openPopup: {
        title: "Mở popup Heta",
        description: "Mở cửa sổ Heta - Trợ lý Tab từ bất kỳ đâu"
      },
      toggleFreeze: {
        title: "Bật/tắt Đóng băng (Tab hiện tại)",
        description:
          "Khóa hoặc mở khóa bảo vệ Đóng băng cho tab http/https đang mở"
      },
      fallbackDescription: "Lệnh phím tắt tiện ích",
      loading: "Đang tải phím tắt trình duyệt...",
      empty: "Chưa có phím tắt tiện ích nào được đăng ký trên trình duyệt này.",
      customize: "Tùy chỉnh",
      footerDefault: "Đổi phím tắt toàn cục trong cài đặt trình duyệt.",
      footerFirefoxManual: "Mở about:addons -> Quản lý phím tắt tiện ích.",
      footerChromiumManual: "Mở {{url}} trong trình duyệt của bạn."
    }
  },
  settings: {
    title: "Cài đặt",
    description: "Tùy chỉnh giao diện, ngôn ngữ & menu chuột phải",
    appearance: {
      title: "Giao diện",
      themeLabel: "Chủ đề",
      themeDescription: "Theo hệ thống hoặc chọn giao diện cố định",
      themes: {
        system: "Hệ thống",
        light: "Sáng",
        dark: "Tối"
      },
      languageLabel: "Ngôn ngữ",
      languageDescription: "Theo ngôn ngữ trình duyệt hoặc chọn thủ công",
      languageAuto: "Tự động ({{language}})"
    },
    contextMenu: {
      title: "Menu chuột phải",
      modes: {
        cascading: "Phân cấp",
        flat: "Phẳng",
        hidden: "Ẩn"
      },
      linkedInstance: {
        label: "Phiên liên kết",
        description: "Thao tác Thêm, Đẩy và Lấy tab"
      },
      protectCurrentTab: {
        label: "Bảo vệ tab hiện tại",
        description: "Đóng băng, Chống chuyển hướng, Bỏ bảo vệ"
      },
      openUrl: {
        label: "Mở liên kết được bảo vệ",
        description: "Hiện khi nhấn vào liên kết và phương tiện"
      },
      openSelection: {
        label: "Mở vùng chọn được bảo vệ",
        description: "Hiện khi bôi đen văn bản"
      }
    },
    redirect: {
      title: "Chuyển hướng",
      badgeLabel: "Hiện huy hiệu tạm khi chuyển hướng",
      badgeDescription:
        "Nháy nhẹ huy hiệu trên biểu tượng tiện ích khi quy tắc chuyển hướng được kích hoạt."
    },
    diagnostics: {
      title: "Chẩn đoán",
      urlInfoLabel: "Hiện thông tin URL nhận diện trong menu chuột phải",
      urlInfoDescription:
        "Thêm 2 mục thông tin dưới \"Mở Heta\" hiển thị URL đích và vùng chọn nhận diện được (tối đa {{maxLength}} ký tự)."
    }
  }
} as const
