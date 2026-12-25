export const viExtractor = {
  title: "Trích xuất",
  capsule: {
    selected: "Đã chọn {{count}}",
    visible: {
      other: "{{count}} tab hiển thị"
    }
  },
  toolbar: {
    selectAllVisible: "Chọn tất cả đang hiện",
    refreshTabs: "Làm mới tab",
    filterPlaceholder: "Lọc URL..."
  },
  untitled: "Không tiêu đề",
  empty: {
    title: "Không tìm thấy tab",
    noMatch: "Không có tab nào khớp \"{{query}}\"",
    noTabs: "Không tìm thấy tab nào trong cửa sổ hiện tại."
  },
  footer: {
    formatLabel: "Mẫu:",
    editFormat: "Sửa mẫu",
    rowCount: {
      other: "{{count}} dòng"
    }
  },
  preview: {
    title: "Xem trước kết quả trích xuất",
    description: "Danh sách tab được định dạng theo mẫu hiện tại",
    countLabel: "dòng"
  },
  formatDialog: {
    title: "Mẫu định dạng xuất",
    description: "Tùy chỉnh cấu trúc cho từng dòng tab trích xuất",
    templateLabel: "Mẫu định dạng",
    templatePlaceholder: "<id>. <name> - <url>",
    insertParamsLabel: "Chèn tham số",
    insertParamTitle: "Nhấn để chèn {{param}}",
    livePreviewLabel: "Xem trước nhanh (2 mục đầu)",
    previewPlaceholder: "Nhập mẫu định dạng hợp lệ để xem trước",
    saveTemplate: "Lưu mẫu",
    saveTemplateTitle: "Lưu mẫu (Ctrl+Enter)",
    invalidTemplate: "Mẫu định dạng không hợp lệ.",
    params: {
      id: "Số thứ tự (1, 2, 3...)",
      idp: "Số thứ tự đệm 0 (01, 02, 03...)",
      url: "URL đầy đủ của tab",
      urlo: "Origin (giao thức://host:port)",
      urlp: "Đường dẫn URL (origin + pathname)",
      name: "Tiêu đề trang"
    }
  },
  validation: {
    empty: "Mẫu định dạng không được để trống.",
    unsupportedParams: "Tham số không hỗ trợ: {{params}}"
  }
} as const
