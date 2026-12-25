export const viProfiles = {
  title: "Quản lý hồ sơ",
  aboutTitle: "Tìm hiểu tính năng Quản lý hồ sơ",
  header: {
    exportAllAria: "Xuất toàn bộ hồ sơ ra JSON",
    exportEmptyTitle: "Không có hồ sơ để xuất",
    importTitle: "Nhập hồ sơ từ JSON"
  },
  capsule: {
    profiles: {
      other: "{{count}} hồ sơ"
    }
  },
  card: {
    scopeCount: {
      other: "{{count}} phạm vi"
    },
    includedScopesTitle: "Phạm vi bao gồm:\n{{items}}",
    noScopesTitle: "Không có phạm vi nào",
    saveAria: "Lưu trạng thái hiện tại vào {{name}}",
    saveTitle: "Lưu không gian làm việc hiện tại vào hồ sơ này",
    reapplyAria: "Áp dụng lại hồ sơ đang dùng {{name}}",
    loadAria: "Nạp hồ sơ {{name}}",
    reapplyTitle: "Hồ sơ đang dùng (nhấn để áp dụng lại)",
    loadTitle: "Nạp / Kích hoạt hồ sơ này",
    moreOptionsAria: "Tùy chọn khác cho {{name}}"
  },
  scopes: {
    batchUrl: {
      label: "Mở loạt URL",
      description: "Mở loạt URL",
      summaryUrls: "Mở loạt URL ({{count}} URL)",
      summaryPattern: "Mở loạt URL (mẫu)"
    },
    extractor: {
      label: "Trích xuất URL",
      description: "Trích xuất URL"
    },
    blockSite: {
      label: "Chặn trang",
      description: "Chặn trang"
    },
    redirect: {
      label: "Quy tắc chuyển hướng",
      description: "Quy tắc chuyển hướng"
    },
    instances: {
      label: "Phiên",
      description: "Phiên (Không gian làm việc & tab đã lưu)"
    },
    summaryCount: "{{label}} ({{count}})",
    summaryEmpty: "{{label}} (trống — sẽ xóa dữ liệu hiện tại)"
  },
  empty: {
    title: "Chưa có hồ sơ nào",
    descriptionPrefix: "Nhấn ",
    createHighlight: "+ Tạo",
    orText: " hoặc ",
    importHighlight: "Nhập",
    descriptionSuffix: " để bắt đầu."
  },
  formDialog: {
    createTitle: "Tạo hồ sơ mới",
    editTitle: "Sửa hồ sơ",
    createDescription: "Lưu cấu hình tiện ích với các phạm vi tự chọn",
    editDescription: "Cập nhật thông tin và phạm vi của hồ sơ",
    nameLabel: "Tên hồ sơ",
    namePlaceholder: "vd: Công việc, Lập trình, Mua sắm",
    descriptionLabel: "Mô tả",
    optionalLabel: "(tùy chọn)",
    descriptionPlaceholder: "Ghi chú hoặc chi tiết về hồ sơ này...",
    includedScopesLabel: "Phạm vi bao gồm",
    editScopesHint:
      "Phạm vi bỏ chọn sẽ bị gỡ bỏ; phạm vi mới chọn sẽ chụp trạng thái hiện tại; phạm vi không đổi sẽ giữ nguyên bản lưu cũ.",
    createButton: "Tạo hồ sơ",
    invalidName: "Tên hồ sơ không hợp lệ.",
    selectAtLeastOneScope:
      "Vui lòng chọn ít nhất một phạm vi để lưu trong hồ sơ này.",
    createFailed: "Không thể tạo hồ sơ.",
    updateFailed: "Không thể cập nhật hồ sơ."
  },
  infoDialog: {
    title: "Tính năng Quản lý hồ sơ",
    description: "Lưu, nạp và chuyển đổi giữa các cấu hình tiện ích tùy chỉnh",
    useful1: "Lưu trạng thái tiện ích hiện tại thành hồ sơ tái sử dụng",
    useful2: "Chuyển đổi nhanh cấu hình cho công việc, học tập hoặc nghiên cứu",
    useful3: "Sao lưu và khôi phục dữ liệu tiện ích qua tệp JSON",
    useful4:
      "Tùy chọn phạm vi lưu trữ (Mở loạt, Trích xuất, Chặn, Chuyển hướng, Phiên)",
    step1: "Nhấn + Tạo để tạo hồ sơ mới với các phạm vi tự chọn",
    step2: "Nhấn nút Lưu trên thẻ hồ sơ để cập nhật bản lưu từ trạng thái hiện tại",
    step3: "Nhấn nút Nạp để áp dụng riêng các phạm vi có trong hồ sơ đó",
    step4: "Dùng menu (...) để chỉnh sửa, xuất hoặc xóa hồ sơ",
    feature1:
      "Chọn phạm vi chi tiết: Mở loạt, Trích xuất, Chặn trang, Chuyển hướng, Phiên",
    feature2: "Nhập & xuất hồ sơ theo chuẩn tệp sao lưu JSON",
    feature3: "Đánh dấu trực quan hồ sơ đang kích hoạt",
    feature4: "Tự động theo dõi thời điểm sửa đổi gần nhất"
  },
  confirm: {
    saveTitle: "Cập nhật hồ sơ \"{{name}}\"?",
    saveDescription:
      "Ghi đè bản lưu cho: {{scopes}} bằng trạng thái không gian hiện tại?",
    saveConfirm: "Lưu bản chụp",
    loadTitle: "Nạp hồ sơ \"{{name}}\"?",
    loadDescription:
      "Thao tác này sẽ thay thế các phạm vi sau: {{scopes}}. Các phạm vi không chọn sẽ được giữ nguyên.",
    loadConfirm: "Nạp hồ sơ",
    deleteTitle: "Xóa hồ sơ \"{{name}}\"?",
    deleteDescription:
      "Bạn có chắc muốn xóa hồ sơ \"{{name}}\"? Hành động này không thể hoàn tác.",
    deleteConfirm: "Xóa hồ sơ"
  },
  toasts: {
    imported: "Đã nhập {{count}} hồ sơ.",
    invalidJson: "Tệp JSON hồ sơ không hợp lệ.",
    noProfilesToExport: "Không có hồ sơ nào để xuất."
  },
  validation: {
    nameRequired: "Vui lòng nhập tên hồ sơ.",
    nameMinLength: "Tên hồ sơ phải có ít nhất 2 ký tự.",
    nameDuplicate: "Tên hồ sơ đã tồn tại."
  },
  messages: {
    createdAndActivated: "Đã tạo và kích hoạt \"{{name}}\".",
    notFound: "Không tìm thấy hồ sơ.",
    updated: "Đã cập nhật hồ sơ \"{{name}}\".",
    snapshotSaveFailed: "Không thể cập nhật bản chụp hồ sơ.",
    snapshotSaved: "Đã lưu không gian hiện tại vào \"{{name}}\".",
    applyStateFailed: "Không thể áp dụng trạng thái hồ sơ.",
    restoreInstancesFailed: "Không thể khôi phục danh sách phiên của hồ sơ.",
    activated: "Đã kích hoạt hồ sơ \"{{name}}\".",
    activateFailed: "Không thể kích hoạt hồ sơ.",
    deleteFailed: "Không thể xóa hồ sơ.",
    deleted: "Đã xóa hồ sơ \"{{name}}\".",
    noValidProfilesInJson: "Không tìm thấy hồ sơ hợp lệ trong tệp JSON.",
    importSaveFailed: "Không thể lưu các hồ sơ đã nhập."
  },
  importPage: {
    documentTitle: "Nhập hồ sơ - Heta",
    dropzoneAria: "Tải lên tệp JSON",
    dropzoneHint:
      "Nhấp để chọn tệp .json hoặc kéo thả vào đây. Hỗ trợ cả tệp xuất hồ sơ v1 và v2."
  }
} as const
