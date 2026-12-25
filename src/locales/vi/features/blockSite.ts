export const viBlockSite = {
  title: "Quản lý chặn trang",
  aboutTitle: "Tìm hiểu tính năng Chặn trang",
  addBar: {
    placeholder: "Tên miền/URL cần chặn (vd: example.com/path)",
    bulkTitle: "Thêm nhiều tên miền / URL",
    blockDomain: "Chặn tên miền",
    blockDomainDesc: "Chặn toàn bộ tên miền (*.site.com)",
    blockUrlPath: "Chặn đường dẫn URL",
    blockUrlPathDesc: "Chỉ chặn đường dẫn (bỏ query)"
  },
  sort: {
    name: "Tên",
    date: "Ngày sửa đổi",
    status: "Trạng thái"
  },
  item: {
    selectAria: "Chọn {{domain}}",
    saveEdit: "Lưu chỉnh sửa",
    cancelEdit: "Hủy chỉnh sửa",
    disableTitle: "Tắt chặn tên miền này",
    enableTitle: "Bật chặn tên miền này",
    editTitle: "Sửa tên miền",
    removeTitle: "Gỡ tên miền"
  },
  empty: {
    title: "Chưa có tên miền nào bị chặn",
    description: "Thêm một tên miền ở trên để bắt đầu.",
    noMatchTitle: "Không có kết quả khớp",
    noMatchDescription: "Không có tên miền nào khớp bộ lọc trạng thái hiện tại."
  },
  bulkDialog: {
    title: "Thêm nhiều tên miền / URL",
    description: "Dán nhiều tên miền hoặc đường dẫn URL (mỗi dòng một mục)",
    label: "Danh sách tên miền & mẫu URL",
    hint: "Các mục trùng lặp hoặc không hợp lệ sẽ được báo cáo tự động.",
    confirm: "Thêm tên miền",
    confirmTitle: "Thêm tên miền (Ctrl+Enter)"
  },
  infoDialog: {
    title: "Tính năng Chặn trang",
    description: "Ngăn truy cập vào các tên miền cụ thể trên trình duyệt",
    useful1: "Chặn tên miền quảng cáo và theo dõi",
    useful2: "Hạn chế truy cập các trang gây xao nhãng",
    useful3: "Tạo môi trường duyệt web tập trung",
    useful4: "Chặn trang web độc hại hoặc không mong muốn",
    step1: "Thêm tên miền vào danh sách chặn ở ô nhập phía trên",
    step2: "Thay đổi được đồng bộ tự động vào quy tắc chặn của trình duyệt",
    step3: "Trình duyệt sẽ chủ động ngăn kết nối tới các tên miền này",
    step4: "Cả yêu cầu đến và đi đều được chặn",
    feature1:
      "Chặn tên miền chính và mọi tên miền con (vd: example.com chặn cả www.example.com)",
    feature2: "Chặn mọi loại tài nguyên (trang, script, hình ảnh...)",
    feature3: "Chỉnh sửa, bật/tắt hoặc gỡ tên miền dễ dàng",
    feature4: "Chọn và quản lý hàng loạt nhiều tên miền cùng lúc"
  },
  confirm: {
    removeTitle: "Gỡ tên miền đã chặn?",
    removeDescription: "Bạn có chắc muốn bỏ chặn và gỡ \"{{domain}}\"?",
    disableSelectedTitle: "Tắt {{count}} tên miền đã chọn?",
    disableSelectedDescription:
      "Tạm dừng chặn đối với {{count}} tên miền đang bật đã chọn.",
    enableSelectedTitle: "Bật {{count}} tên miền đã chọn?",
    enableSelectedDescription:
      "Bật lại chặn đối với {{count}} tên miền đang tắt đã chọn.",
    deleteSelectedTitle: "Xóa {{count}} tên miền đã chọn?",
    deleteSelectedDescription:
      "Gỡ {{count}} tên miền đã chọn khỏi danh sách chặn và khôi phục truy cập bình thường."
  },
  toasts: {
    invalidPattern: "Tên miền hoặc mẫu URL không hợp lệ.",
    invalidDomain: "Tên miền không hợp lệ.",
    invalidActiveTab: "Tab hiện tại không có URL HTTP hợp lệ.",
    extractDomainFailed: "Không thể lấy tên miền từ tab hiện tại.",
    extractPathFailed: "Không thể lấy đường dẫn URL từ tab hiện tại.",
    blockedDomain: "Đã chặn tên miền \"{{domain}}\".",
    blockedPath: "Đã chặn đường dẫn URL \"{{path}}\".",
    noValidDomains: "Không có tên miền hợp lệ nào được nhập.",
    bulkAddedAll: {
      other: "Đã chặn {{count}} tên miền."
    },
    bulkAddedPartial: {
      other: "Đã chặn {{count}} tên miền · {{skipped}}."
    },
    bulkAddedNone: "Không chặn được tên miền nào: {{skipped}}."
  },
  validation: {
    empty: "Không được để trống.",
    invalidHost: "Tên miền/host trong mẫu URL không hợp lệ.",
    minSegments: "Tên miền phải có ít nhất hai phần (vd: example.com).",
    invalidFormat: "Định dạng tên miền không hợp lệ.",
    duplicate: "Tên miền hoặc mẫu này đã bị chặn."
  }
} as const
