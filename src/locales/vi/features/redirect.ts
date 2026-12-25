export const viRedirect = {
  title: "Quản lý chuyển hướng",
  aboutTitle: "Tìm hiểu tính năng Chuyển hướng",
  addBar: {
    fromPlaceholder: "Mẫu nguồn (vd: *.ads.com)",
    toPlaceholder: "URL đích (vd: google.com)",
    preservePathAria: "Giữ đường dẫn và query",
    preservePathOn: "Giữ đường dẫn, query & hash: BẬT",
    preservePathOff: "Giữ đường dẫn, query & hash: TẮT",
    bulkTitle: "Thêm nhiều quy tắc chuyển hướng"
  },
  sort: {
    source: "URL nguồn",
    target: "URL đích",
    date: "Ngày sửa đổi",
    status: "Trạng thái"
  },
  item: {
    fromPlaceholder: "Mẫu nguồn",
    toPlaceholder: "URL đích",
    selectAria: "Chọn {{url}}",
    keepPathBadge: "giữ đường dẫn",
    preservePathOnAria: "Tắt giữ đường dẫn cho {{url}}",
    preservePathOffAria: "Bật giữ đường dẫn cho {{url}}",
    preservePathOnTitle: "Giữ đường dẫn, query & hash: BẬT (nhấn để tắt)",
    preservePathOffTitle: "Giữ đường dẫn, query & hash: TẮT (nhấn để bật)",
    saveEdit: "Lưu chỉnh sửa",
    cancelEdit: "Hủy chỉnh sửa",
    disableTitle: "Tắt quy tắc chuyển hướng này",
    enableTitle: "Bật quy tắc chuyển hướng này",
    editTitle: "Sửa quy tắc",
    removeTitle: "Gỡ quy tắc"
  },
  empty: {
    title: "Chưa có quy tắc chuyển hướng",
    description: "Thêm một mẫu chuyển hướng ở trên để bắt đầu.",
    noMatchTitle: "Không có quy tắc khớp",
    noMatchDescription: "Không có quy tắc nào khớp bộ lọc trạng thái hiện tại."
  },
  bulkDialog: {
    title: "Thêm nhiều quy tắc chuyển hướng",
    description: "Mỗi dòng một quy tắc (URL nguồn và URL đích cách nhau bởi dấu cách)",
    label: "Danh sách quy tắc (nguồn đích)",
    hint: "Mẹo: URL đích chưa có http:// hoặc https:// sẽ được tự động thêm https://.",
    keepPath: "Giữ đường dẫn & query",
    confirm: "Thêm quy tắc",
    confirmTitle: "Thêm quy tắc (Ctrl+Enter)"
  },
  infoDialog: {
    title: "Tính năng Chuyển hướng",
    description: "Tự động chuyển hướng yêu cầu từ mẫu URL này sang URL khác",
    useful1: "Chuyển hướng tên miền cũ sang địa chỉ mới",
    useful2: "Chặn quảng cáo hoặc tracker bằng cách chuyển sang trang trống",
    useful3: "Tạo lối tắt tùy chỉnh đến các trang hay dùng",
    useful4: "Chuyển hướng URL theo dõi sang lựa chọn riêng tư hơn",
    step1: "Nhập mẫu URL nguồn (hỗ trợ ký tự đại diện *)",
    step2: "Nhập URL đích (nếu thiếu giao thức sẽ tự thêm https://)",
    step3: "Nhấn + Thêm hoặc phím Enter",
    step4: "Thay đổi được đồng bộ tự động vào quy tắc mạng của trình duyệt",
    feature1: "Hỗ trợ mẫu ký tự đại diện (*.example.com hoặc example.com)",
    feature2: "Thêm hàng loạt nhiều quy tắc cùng lúc",
    feature3: "Chỉnh sửa trực tiếp hoặc bật/tắt từng quy tắc",
    feature4: "Đồng bộ tức thì qua Declarative Net Request"
  },
  confirm: {
    removeTitle: "Gỡ quy tắc chuyển hướng?",
    removeDescription: "Bạn có chắc muốn gỡ quy tắc từ \"{{fromUrl}}\" sang \"{{toUrl}}\"?",
    disableSelectedTitle: "Tắt {{count}} quy tắc đã chọn?",
    disableSelectedDescription:
      "Tạm dừng chuyển hướng cho {{count}} quy tắc đang bật đã chọn.",
    enableSelectedTitle: "Bật {{count}} quy tắc đã chọn?",
    enableSelectedDescription:
      "Bật lại chuyển hướng cho {{count}} quy tắc đang tắt đã chọn.",
    deleteSelectedTitle: "Xóa {{count}} quy tắc đã chọn?",
    deleteSelectedDescription:
      "Gỡ {{count}} quy tắc chuyển hướng đã chọn khỏi cài đặt."
  },
  toasts: {
    emptySource: "URL nguồn không được để trống.",
    emptyTarget: "URL đích không được để trống.",
    invalidRule: "Quy tắc không hợp lệ.",
    noValidRules: "Không có quy tắc chuyển hướng hợp lệ.",
    bulkAddedAll: {
      other: "Đã thêm {{count}} quy tắc chuyển hướng."
    },
    bulkAddedPartial: {
      other: "Đã thêm {{count}} quy tắc · {{skipped}}."
    },
    bulkAddedNone: "Không thêm được quy tắc chuyển hướng nào: {{skipped}}."
  },
  validation: {
    emptySource: "URL nguồn không được để trống.",
    emptyTarget: "URL đích không được để trống.",
    minSegments: "Mẫu URL nguồn phải có ít nhất hai phần.",
    invalidSourceFormat: "Định dạng mẫu URL nguồn không hợp lệ.",
    invalidTargetUrl: "URL đích không hợp lệ.",
    duplicate: "Quy tắc chuyển hướng đã tồn tại."
  }
} as const
