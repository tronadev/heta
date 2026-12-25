export const viFreezeTab = {
  title: "Bảo vệ tab hiện tại",
  toolbar: {
    infoAria: "Giải thích chế độ và trợ giúp",
    infoTitle: "Giải thích chế độ & Trợ giúp",
    openAria: "Mở trong tab bảo vệ",
    openTitle: "Mở trong tab bảo vệ",
    refreshAria: "Làm mới trạng thái tab",
    refreshTitle: "Làm mới trạng thái tab"
  },
  hostAccess: {
    warning: "Cần cấp quyền truy cập trang web để dùng Đóng băng & Chống chuyển hướng.",
    grantButton: "Cấp quyền",
    granted: "Đã cấp quyền truy cập trang web.",
    required: "Cần quyền truy cập trang web để bật bảo vệ tab."
  },
  noHttpTab:
    "Vui lòng chuyển sang một trang web hợp lệ (http/https) để bật bảo vệ đóng băng tab.",
  modes: {
    freeze: {
      label: "Đóng băng",
      shortLabel: "Đóng băng",
      description: "Khóa chặt: Chặn chuyển trang, form & tự chuyển hướng",
      activeStatusLabel: "Đang bật: Đóng băng toàn bộ điều hướng",
      openButtonLabel: "Mở với Đóng băng",
      openDescription: "Khóa tab ngay khi mở. Chặn điều hướng & chuyển hướng."
    },
    "anti-redirect": {
      label: "Chống chuyển hướng",
      shortLabel: "Chống chuyển",
      description: "Khóa thông minh: Chặn tự chuyển hướng, vẫn cho bấm link",
      activeStatusLabel: "Đang bật: Bảo vệ chống chuyển hướng",
      openButtonLabel: "Mở với Chống chuyển",
      openDescription: "Chặn tự chuyển hướng, vẫn cho phép người dùng bấm liên kết."
    }
  },
  unlockTab: "Mở khóa tab",
  unlockAll: "Mở khóa tất cả",
  list: {
    title: "Tab đang bảo vệ",
    loading: "Đang tải danh sách tab...",
    emptyTitle: "Chưa có tab nào được khóa",
    emptyDescription:
      "Chọn một tab trình duyệt và bật Đóng băng hoặc Chống chuyển hướng để ngăn điều hướng ngoài ý muốn.",
    editAria: "Sửa URL cho {{target}}",
    editTitle: "Sửa URL đã khóa",
    switchAria: "Chuyển sang {{target}}",
    switchTitle: "Chuyển sang tab này",
    unlockAria: "Mở khóa {{target}}",
    unlockTitle: "Mở khóa tab"
  },
  openDialog: {
    title: "Mở trong tab bảo vệ",
    description: "Mở URL mới kèm chế độ bảo vệ tức thì",
    targetUrlLabel: "URL đích:",
    urlPlaceholder: "vd: https://example.com",
    urlHint: "Nhập tên miền hoặc URL đầy đủ. Giao thức (https://) sẽ tự thêm nếu thiếu.",
    selectModeLabel: "Chọn chế độ bảo vệ khi mở:",
    invalidUrl: "Vui lòng nhập URL http/https hợp lệ.",
    openFailed: "Không thể mở tab bảo vệ.",
    launchFailed: "Khởi chạy tab bảo vệ thất bại."
  },
  editDialog: {
    title: "Sửa URL được bảo vệ",
    descriptionWithTitle: "Cập nhật URL đã khóa cho \"{{title}}\"",
    descriptionFallback: "Cập nhật URL đã khóa cho tab được bảo vệ này",
    lockedUrlLabel: "URL đã khóa:",
    urlPlaceholder: "vd: https://example.com",
    urlHint: "Giao thức (https://) sẽ tự thêm nếu thiếu.",
    navigateCheckbox: "Chuyển tab tới URL mới",
    saveUrl: "Lưu URL",
    invalidUrl: "Vui lòng nhập URL http/https hợp lệ.",
    updateFailed: "Không thể cập nhật URL đã khóa."
  },
  infoDialog: {
    title: "Đóng băng tab & Chế độ bảo vệ",
    description: "Khóa tab để ngăn chuyển hướng ngoài ý muốn hoặc giữ nguyên trạng thái trang",
    freezeTitle: "Chế độ Đóng băng [Huy hiệu: F]",
    freezeIntro:
      "Khóa chặt tab tại URL hiện tại bằng quy tắc Declarative Net Request của trình duyệt.",
    freezePoint1:
      "Chặn điều hướng cấp cao nhất, kể cả chuyển hướng cùng tên miền và HTTP 302.",
    freezePoint2:
      "Chặn liên kết điều hướng (a[href], area[href]), gửi form và thẻ meta refresh.",
    freezePoint3:
      "Các nút tương tác ngay trên trang như phát video, dropdown và checkbox vẫn dùng bình thường.",
    antiTitle: "Chế độ Chống chuyển hướng [Huy hiệu: A]",
    antiIntro:
      "Chế độ bảo vệ thông minh phân biệt thao tác chủ động của người dùng với tự động chuyển hướng.",
    antiPoint1:
      "Chặn tự động chuyển hướng (JS location, click giả lập, meta refresh, hẹn giờ nền).",
    antiPoint2:
      "Cho phép nhấp liên kết thật, gửi form, nhập thanh địa chỉ, dấu trang và lùi/tiến trang.",
    antiPoint3:
      "Tự động cập nhật URL đích đã khóa khi bạn chủ động điều hướng.",
    badgeTitle: "Huy hiệu trên thanh công cụ:",
    badgeDescription:
      "Biểu tượng tiện ích sẽ hiển thị huy hiệu F màu cam cho Đóng băng hoặc A màu tím cho Chống chuyển hướng khi bạn chuyển sang tab đang bảo vệ."
  },
  confirm: {
    unlockTitle: "Mở khóa tab bảo vệ?",
    unlockDescription: "Tắt bảo vệ cho \"{{title}}\"?",
    thisTabFallback: "tab này",
    unlockAllTitle: "Mở khóa tất cả tab bảo vệ?",
    unlockAllDescription: "Tắt bảo vệ cho toàn bộ {{count}} tab đang bảo vệ?"
  },
  toasts: {
    updateFailed: "Không thể cập nhật trạng thái đóng băng.",
    unlockFailed: "Không thể mở khóa tab.",
    unlockAllFailed: "Không thể mở khóa các tab.",
    switchFailed: "Không thể chuyển sang tab."
  },
  messages: {
    applyRuleFailed:
      "Không thể áp dụng quy tắc bảo vệ. Hãy kiểm tra quyền truy cập trang web.",
    saveStateFailed: "Không thể lưu trạng thái bảo vệ của tab.",
    openTabFailed: "Không thể mở tab trình duyệt mới.",
    applyRuleNewTabFailed:
      "Không thể áp dụng quy tắc bảo vệ. Hãy kiểm tra quyền truy cập trang web.",
    tabOpenedRuleFailed:
      "Đã mở tab nhưng không thể áp dụng quy tắc bảo vệ. Hãy kiểm tra quyền truy cập.",
    persistNewTabFailed: "Không thể lưu trạng thái bảo vệ cho tab mới.",
    navigateFailed: "Không thể điều hướng tab được bảo vệ.",
    entryNotFound: "Không tìm thấy mục tab đang bảo vệ.",
    updateRuleFailed:
      "Không thể cập nhật quy tắc bảo vệ. Hãy kiểm tra quyền truy cập trang web.",
    saveUpdatedUrlFailed: "Không thể lưu URL bảo vệ đã cập nhật.",
    unlockedTabs: "Đã mở khóa {{count}} tab.",
    noProtectedTabs: "Không có tab bảo vệ nào để mở khóa.",
    unlockAllFailed: "Không thể mở khóa toàn bộ tab bảo vệ.",
    updateProtectionFailed: "Không thể cập nhật bảo vệ cho tab.",
    cannotFreezeNonWeb: "Không thể đóng băng trang không phải web."
  }
} as const
