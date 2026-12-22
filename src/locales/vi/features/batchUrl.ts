export const viBatchUrl = {
  title: "Mở loạt URL",
  linkCount: {
    other: "({{count}} liên kết)"
  },
  linkCountBare: {
    other: "{{count}} liên kết"
  },
  toolbar: {
    addActiveTab: "Thêm URL tab hiện tại vào danh sách",
    addActiveTabLocked: "Không thể thêm URL khi đang mở theo đợt",
    addedActiveTab: "Đã thêm URL tab hiện tại",
    importPattern: "Nhập theo mẫu",
    clearLinks: "Xóa danh sách"
  },
  textarea: {
    placeholder: "Dán các URL tại đây (mỗi dòng một URL) hoặc nhập theo mẫu...",
    lockedTitle: "Đang mở theo đợt. Đặt lại tiến trình để chỉnh sửa URL.",
    lockedBadge: "Đã khóa (đang chạy)"
  },
  controls: {
    sizeLabel: "Cỡ đợt:",
    openAll: "MỞ HẾT",
    openEach: "TỪNG ĐỢT",
    resetProgress: "Đặt lại tiến trình mở",
    settingsTitle: "Cài đặt mở loạt",
    settingsButtonTitle: "Cài đặt mở theo đợt",
    openModeLabel: "Chế độ mở:",
    modes: {
      normal: "Thường",
      antiRedirect: "Chống chuyển",
      freeze: "Đóng băng"
    },
    modeDescriptions: {
      normal: "Mở tab thông thường, không bật bảo vệ.",
      antiRedirect:
        "Chặn tự động chuyển hướng nền nhưng vẫn cho phép nhấp chuột.",
      freeze: "Khóa cứng từng tab tại URL đích vừa mở."
    },
    moreActionsTitle: "Thao tác thêm với URL hiện tại",
    addToInstance: "Thêm vào phiên",
    createInstance: "Tạo phiên mới",
    blockDomains: "Chặn tên miền",
    blockUrlPaths: "Chặn đường dẫn URL",
    openedProgress:
      "Đã mở đợt {{batch}}/{{totalBatches}} ({{opened}}/{{total}})",
    readyProgress: "Sẵn sàng (tổng {{count}} URL)"
  },
  patternDialog: {
    title: "Nhập theo mẫu",
    step1Desc: "Thiết lập mẫu URL và dải ID",
    step2Desc: "Xem trước và xác nhận nhập",
    urlPatternLabel: "Mẫu URL",
    urlPatternPlaceholder: "https://example.com/item/{id}",
    prependWwwTitle: "Thêm tiền tố https://www.",
    insertIdTitle: "Chèn biến {id}",
    idRangeLabel: "Dải ID",
    startIdPlaceholder: "ID bắt đầu",
    endIdPlaceholder: "ID kết thúc",
    shiftRangeTitle: "Dịch dải ID tiếp theo",
    previewLabel: "Xem trước URL đã tạo",
    previewMore: "... (+{{count}} URL khác) ...",
    continueTitle: "Tiếp tục (Ctrl+Enter)",
    importTitle: "Nhập (Ctrl+Enter)",
    importButton: "Nhập {{count}} URL",
    noUrlsGenerated: "Không có URL nào được tạo.",
    generateFailed: "Không thể tạo danh sách URL."
  },
  confirm: {
    clearTitle: "Xóa toàn bộ URL?",
    clearDescription: "Thao tác này sẽ xóa toàn bộ {{count}} URL khỏi danh sách.",
    clearConfirm: "Xóa URL",
    blockDomainsTitle: "Chặn các tên miền trích xuất?",
    blockDomainsDescription:
      "Tìm thấy {{count}} tên miền duy nhất từ danh sách URL. Bạn có muốn thêm vào danh sách chặn không?",
    blockDomainsConfirm: "Chặn tên miền",
    blockPathsTitle: "Chặn các đường dẫn URL trích xuất?",
    blockPathsDescription:
      "Tìm thấy {{count}} đường dẫn URL duy nhất từ danh sách URL. Bạn có muốn thêm vào danh sách chặn không?",
    blockPathsConfirm: "Chặn đường dẫn"
  },
  toasts: {
    allOpenedReset: "Đã mở hết URL. Đang đặt lại tiến trình.",
    invalidActiveTab: "Tab hiện tại không có URL HTTP hợp lệ.",
    urlAlreadyInList: "URL này đã có trong danh sách.",
    getActiveTabFailed: "Không thể lấy thông tin tab hiện tại.",
    noValidDomains: "Không trích xuất được tên miền hợp lệ từ URL.",
    noValidPaths: "Không trích xuất được đường dẫn URL hợp lệ.",
    domainsAlreadyBlocked: "Tất cả tên miền trích xuất đều đã nằm trong danh sách chặn.",
    pathsAlreadyBlocked: "Tất cả đường dẫn URL trích xuất đều đã nằm trong danh sách chặn.",
    addedDomains: "Đã thêm {{count}} tên miền mới vào danh sách chặn.",
    addedPaths: "Đã thêm {{count}} đường dẫn URL mới vào danh sách chặn.",
    addedToInstance: "Đã thêm URL vào phiên \"{{name}}\".",
    addToInstanceFailed: "Không thể thêm URL vào phiên.",
    createdInstance: "Đã tạo phiên mới \"{{name}}\" với {{count}} URL.",
    createInstanceFailed: "Không thể tạo phiên."
  },
  validation: {
    patternRequired: "Vui lòng nhập mẫu URL.",
    missingPlaceholder: "Mẫu URL phải chứa biến {id}.",
    invalidNumbers: "ID bắt đầu và kết thúc phải là số hợp lệ.",
    startGreaterThanEnd: "ID bắt đầu phải nhỏ hơn hoặc bằng ID kết thúc.",
    rangeTooLarge: "Dải ID quá lớn (tối đa 10.000 URL)."
  }
} as const
