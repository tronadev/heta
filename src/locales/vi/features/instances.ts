export const viInstances = {
  title: "Quản lý phiên",
  aboutTitle: "Tìm hiểu tính năng Phiên",
  capsule: {
    instances: {
      other: "{{count}} phiên"
    },
    tabs: {
      other: "{{count}} tab"
    },
    groups: {
      other: "{{count}} nhóm"
    },
    clickToView: "Nhấn để xem",
    empty: "Chưa có tab nào được lưu trong phiên này.",
    untitledGroup: "Nhóm chưa đặt tên",
    more: "... và {{count}} tab khác"
  },
  card: {
    linkedTitle: "Đã liên kết với menu chuột phải",
    recentlySavedTitle: "Lưu gần đây nhất",
    recentlyOpenedTitle: "Mở gần đây nhất",
    addTabTitle: "Thêm tab hiện tại (giữ tab mở)",
    pushTabTitle: "Đẩy tab hiện tại (thêm & đóng tab)",
    popTabTitle: "Lấy tab (mở tab đầu & gỡ khỏi phiên)",
    saveTabsTitle: "Lưu toàn bộ tab và nhóm tab hiện tại vào phiên này",
    openTabsTitle: "Mở các tab từ phiên này",
    openInBatch: "Mở trong Mở loạt",
    linkMenu: "Liên kết menu",
    unlinkMenu: "Bỏ liên kết menu",
    empty: "Làm trống"
  },
  empty: {
    title: "Chưa có phiên nào được lưu",
    descriptionPrefix: "Nhấn ",
    descriptionHighlight: "+ Tạo",
    descriptionSuffix: " để lưu nhanh không gian làm việc hiện tại."
  },
  formDialog: {
    createTitle: "Tạo phiên mới",
    editTitle: "Sửa phiên",
    createDescription: "Lưu các tab hiện tại thành bản chụp tái sử dụng",
    editDescription: "Cập nhật tên, màu sắc và biểu tượng phiên",
    nameLabel: "Tên phiên",
    namePlaceholder: "vd: Nghiên cứu, Công việc, Đọc báo",
    colorLabel: "Màu đánh dấu",
    iconLabel: "Biểu tượng",
    withCurrentTabs: "Tạo kèm các tab & nhóm tab đang mở",
    createButton: "Tạo phiên",
    invalidName: "Tên phiên không hợp lệ.",
    createFailed: "Không thể tạo phiên.",
    updateFailed: "Không thể cập nhật phiên."
  },
  openDialog: {
    title: "Mở \"{{name}}\"",
    titleFallback: "Mở phiên",
    description: "Chọn cách khôi phục {{summary}}",
    descriptionFallback: "Chọn chế độ mở",
    tabGroupsUnsupported:
      "Phiên bản trình duyệt này chưa hỗ trợ API nhóm tab.",
    flattenGroups: {
      other: "Gộp {{count}} nhóm đã lưu vào một nhóm duy nhất."
    },
    confirm: "Mở tab",
    modes: {
      append: {
        label: "Thêm vào",
        description: "Thêm các tab đã lưu vào cửa sổ hiện tại (giữ nhóm)."
      },
      replace: {
        label: "Thay thế tất cả",
        description: "Thay thế các tab thường trong cửa sổ (giữ tab ghim)."
      },
      group: {
        label: "Nhóm tab mới",
        description: "Mở toàn bộ tab trong một nhóm mới đặt theo tên phiên."
      },
      newWindow: {
        label: "Cửa sổ mới",
        description: "Mở các tab trong cửa sổ mới (giữ các nhóm đã lưu)."
      }
    }
  },
  selectDialog: {
    title: "Thêm vào phiên có sẵn",
    description: "Chọn một phiên để thêm {{count}} URL",
    noInstances: "Chưa có phiên nào. Vui lòng tạo phiên mới trước.",
    tabCount: "{{count}} tab"
  },
  preview: {
    title: "Phiên: {{name}}",
    titleFallback: "Danh sách tab",
    description: "Các tab đã lưu trong \"{{name}}\"",
    instanceFallback: "Phiên",
    countLabel: "tab"
  },
  infoDialog: {
    title: "Tính năng Quản lý phiên",
    description: "Tạo, lưu và khôi phục nhiều không gian tab",
    useful1: "Sắp xếp dự án, chủ đề hoặc luồng công việc riêng biệt",
    useful2: "Chuyển đổi nhanh giữa các bộ tab khác nhau",
    useful3: "Lưu và khôi phục cấu hình tab bất cứ lúc nào",
    useful4: "Quản lý nhiều phiên duyệt web hiệu quả",
    step1: "Nhấn + Tạo để thêm một phiên tab mới",
    step2: "Dùng nút Lưu để chụp toàn bộ tab và nhóm tab đang mở",
    step3:
      "Dùng nút Mở để khôi phục theo Thêm vào, Thay thế tất cả, Nhóm tab mới hoặc Cửa sổ mới",
    step4: "Chỉnh sửa, làm trống hoặc xóa phiên bất cứ lúc nào",
    feature1: "Giữ nguyên tên, màu sắc và trạng thái thu gọn của nhóm tab",
    feature2: "Thẻ màu và biểu tượng tùy chỉnh dễ nhận diện",
    feature3: "Xem trước số lượng tab và nhóm của từng phiên",
    feature4: "Đánh dấu phiên được lưu và mở gần đây nhất",
    feature5: "Tự động ghi nhớ chế độ mở bạn chọn lần cuối"
  },
  confirm: {
    overwriteTitle: "Ghi đè \"{{name}}\"?",
    overwriteDescription:
      "Thao tác này sẽ thay thế toàn bộ {{count}} tab đã lưu trong \"{{name}}\" bằng các tab và nhóm tab của cửa sổ hiện tại.",
    overwriteConfirm: "Lưu & Ghi đè",
    deleteTitle: "Xóa phiên \"{{name}}\"?",
    deleteDescription:
      "Thao tác này sẽ xóa vĩnh viễn phiên này và toàn bộ {{count}} tab đã lưu bên trong.",
    deleteWarning:
      "Tất cả {{count}} tab đã lưu trong phiên này sẽ bị xóa vĩnh viễn.",
    deleteConfirm: "Xóa phiên",
    openInBatchTitle: "Mở trong Mở loạt URL?",
    openInBatchDescription:
      "Nạp toàn bộ {{count}} URL từ \"{{name}}\" vào Mở loạt và chuyển sang tab đó?",
    openInBatchConfirm: "Mở trong Mở loạt",
    emptyTitle: "Làm trống các tab trong \"{{name}}\"?",
    emptyDescription:
      "Thao tác này sẽ xóa toàn bộ {{count}} tab đã lưu khỏi phiên. Phiên vẫn được giữ lại.",
    emptyConfirm: "Làm trống phiên"
  },
  toasts: {
    noSavedTabs: "Phiên \"{{name}}\" chưa có tab nào được lưu.",
    noTabsForBatch: "\"{{name}}\" không có tab nào để mở trong Mở loạt.",
    alreadyEmpty: "\"{{name}}\" đã trống sẵn.",
    updateFailed: "Không thể cập nhật phiên."
  },
  validation: {
    nameRequired: "Vui lòng nhập tên phiên.",
    nameMinLength: "Tên phiên phải có ít nhất 2 ký tự."
  },
  messages: {
    created: "Đã tạo phiên \"{{name}}\".",
    createFailed: "Không thể tạo phiên.",
    noTabsToSave: "Không có tab nào để lưu.",
    notFound: "Không tìm thấy phiên.",
    saveFailed: "Không thể lưu phiên.",
    savedTabs: "Đã lưu {{count}} tab.",
    savedTabsWithGroups: "Đã lưu {{count}} tab ({{groupCount}} nhóm).",
    noTabs: "Phiên này không có tab nào.",
    openFailed: "Không thể mở các tab.",
    openedAppend: "Đã mở thêm {{count}} tab.",
    openedReplace: "Đã thay thế bằng {{count}} tab.",
    openedGroup: "Đã mở {{count}} tab trong nhóm tab mới.",
    openedNewWindow: "Đã mở {{count}} tab trong cửa sổ mới.",
    noValidActiveTab: "Không có tab web hợp lệ đang mở.",
    updateFailed: "Không thể cập nhật phiên.",
    pushedTab: "Đã đẩy tab vào \"{{name}}\".",
    addedTab: "Đã thêm tab vào \"{{name}}\".",
    noValidUrls: "Không có URL hợp lệ để thêm.",
    addedUrls: "Đã thêm {{count}} URL vào \"{{name}}\".",
    noTabsToPop: "Phiên không còn tab để lấy ra.",
    poppedTab: "Đã mở và lấy tab \"{{title}}\" ra.",
    emptyFailed: "Không thể làm trống phiên.",
    emptiedTabs: "Đã xóa toàn bộ tab trong \"{{name}}\".",
    deleteFailed: "Không thể xóa phiên.",
    deleted: "Đã xóa phiên \"{{name}}\".",
    unlinkedMenu: "Đã hủy liên kết \"{{name}}\" khỏi menu chuột phải.",
    unlinkedMenuGeneric: "Đã hủy liên kết phiên khỏi menu chuột phải.",
    linkedMenu: "Đã liên kết \"{{name}}\" với menu chuột phải!",
    linkedMenuGeneric: "Đã liên kết phiên với menu chuột phải!"
  }
} as const
