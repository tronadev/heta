export const viUrlEditor = {
  title: "Sửa URL",
  aboutTitle: "Tìm hiểu tính năng Sửa URL",
  capsule: {
    params: {
      other: "{{count}} tham số truy vấn"
    }
  },
  header: {
    clean: "Làm sạch",
    cleanCount: "Làm sạch ({{count}})",
    cleanTooltip: "Làm sạch URL — {{actions}}{{rules}}",
    unwrapAction: "Gỡ bọc {{rule}}",
    cleanPathAction: "làm sạch đường dẫn theo dõi",
    removeParamsAction: {
      other: "gỡ {{count}} tham số theo dõi"
    },
    reloadTitle: "Tải lại URL từ tab hiện tại",
    reloadedTitle: "Đã tải lại URL"
  },
  form: {
    currentUrl: "URL hiện tại",
    currentUrlPlaceholder: "https://example.com/path?query=1#section",
    scheme: "Giao thức",
    schemePlaceholder: "https",
    host: "Máy chủ",
    hostPlaceholder: "example.com",
    port: "Cổng",
    portPlaceholder: "443",
    path: "Đường dẫn",
    pathPlaceholder: "/path/to/resource",
    fragment: "Đoạn neo (#)",
    fragmentPlaceholder: "section-name"
  },
  queryParams: {
    title: "Tham số truy vấn",
    clearAll: "Xóa tất cả",
    clearAllTitle: "Xóa toàn bộ tham số truy vấn",
    addParameter: "Thêm tham số",
    keyPlaceholder: "Khóa",
    valuePlaceholder: "Giá trị",
    keyAria: "Khóa tham số {{index}}",
    valueAria: "Giá trị tham số {{index}}",
    removeAria: "Gỡ tham số {{name}}",
    removeTitle: "Gỡ tham số",
    empty: "Chưa có tham số truy vấn. Nhấn \"Thêm tham số\" để bổ sung."
  },
  preview: {
    title: "Xem trước",
    unpin: "Bỏ ghim",
    pinToBottom: "Ghim xuống đáy",
    unpinTitle: "Bỏ ghim khung xem trước",
    pinTitle: "Ghim khung xem trước xuống đáy",
    empty: "Không có bản xem trước"
  },
  footer: {
    copyPreview: "Chép bản xem trước",
    applyToTab: "Áp dụng vào tab",
    applyTitle: "Áp dụng vào tab hiện tại (Ctrl+Enter)"
  },
  infoDialog: {
    title: "Tính năng Sửa URL",
    description: "Phân tách, làm sạch tham số theo dõi, chỉnh sửa và ghép lại URL",
    useful1: "Giao thức — Scheme (https, http)",
    useful2: "Máy chủ — Tên miền hoặc địa chỉ IP (example.com)",
    useful3: "Cổng — Số cổng tùy chọn (vd: 443, 8080)",
    useful4: "Đường dẫn — Đường dẫn tài nguyên (vd: /app/dashboard)",
    useful5: "Tham số truy vấn — Các cặp khóa/giá trị dễ thêm sửa xóa",
    useful6: "Đoạn neo — Phần sau ký tự #",
    step1: "Nhập hoặc dán URL đầy đủ vào ô URL hiện tại hoặc sửa từng phần bên dưới",
    step2: "Khi phát hiện tham số theo dõi hoặc liên kết bọc, nhấn Làm sạch ở thanh tiêu đề",
    step3: "Thêm/sửa/xóa từng Tham số truy vấn (Khóa & Giá trị)",
    step4: "Nhấn Ctrl + Enter (hoặc Cmd + Enter) để áp dụng ngay cho tab hiện tại",
    step5: "Dùng Chép bản xem trước để sao chép URL đã chỉnh sửa",
    feature1: "Tự động đọc URL của tab hiện tại khi mở",
    feature2: "Phân tách tức thì sang từng trường chỉnh sửa kèm xem trước trực tiếp",
    feature3:
      "Nút Làm sạch URL thông minh cho tham số theo dõi toàn cục và trang phổ biến (Google, YouTube, Amazon, Shopee, Facebook, X, TikTok, Reddit...)",
    feature4: "Tự động đồng bộ với chế độ Đóng băng khi sửa URL của tab được bảo vệ",
    feature5: "Thanh thao tác ghim gọn giúp sao chép và điều hướng nhanh"
  },
  confirm: {
    clearTitle: "Xóa toàn bộ tham số?",
    clearDescription: {
      other: "Gỡ toàn bộ {{count}} tham số truy vấn? Hành động này không thể hoàn tác."
    },
    clearConfirm: "Xóa tất cả"
  },
  toasts: {
    noActiveTabReload: "Không có URL tab hiện tại để tải lại.",
    cleaned: "Đã làm sạch URL: {{details}}.",
    cleanedUnwrap: "gỡ bọc {{rule}}",
    cleanedPath: "làm sạch đường dẫn",
    cleanedParams: {
      other: "gỡ {{count}} tham số theo dõi"
    },
    pinSaveFailed: "Không thể lưu tùy chọn ghim khung xem trước.",
    copyFailed: "Không thể sao chép URL."
  },
  validation: {
    invalidCurrentUrl:
      "Nhập URL đầy đủ hợp lệ bao gồm giao thức (vd: https://example.com).",
    decomposeFailed: "Không thể tách URL của tab hiện tại thành các thành phần.",
    invalidScheme:
      "Giao thức phải bắt đầu bằng chữ cái và chỉ dùng ký tự URL hợp lệ.",
    blockedScheme: "Giao thức \"{{scheme}}:\" bị chặn vì lý do bảo mật.",
    hostRequired: "Tên miền (Host) là bắt buộc.",
    invalidHostChars:
      "Tên miền không được chứa dấu cách, dấu gạch chéo hoặc giao thức.",
    portNotSupported: "Không hỗ trợ cổng (Port) cho URL \"{{scheme}}:\".",
    invalidPortRange: "Cổng phải là số từ 1 đến 65535.",
    invalidSyntax: "Tên miền hoặc cú pháp URL không hợp lệ.",
    enterValidUrl: "Nhập URL hợp lệ để áp dụng."
  },
  messages: {
    invalidUrl: "Vui lòng nhập URL hợp lệ.",
    noActiveTab: "Không có tab nào đang mở.",
    unlockBeforeNonHttp:
      "Hãy mở khóa Đóng băng trên tab này trước khi chuyển đến URL không phải HTTP.",
    updateFreezeFailed: "Không thể cập nhật URL bảo vệ Đóng băng.",
    appliedAndUpdatedFreeze: "Đã áp dụng và cập nhật URL bảo vệ Đóng băng.",
    applyFailed: "Không thể áp dụng URL cho tab hiện tại.",
    applied: "Đã áp dụng cho tab hiện tại."
  }
} as const
