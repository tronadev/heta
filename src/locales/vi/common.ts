export const viCommon = {
  actions: {
    add: "Thêm",
    addMultiple: "Thêm nhiều",
    apply: "Áp dụng",
    back: "Quay lại",
    cancel: "Hủy",
    clear: "Xóa",
    clearAll: "Xóa tất cả",
    close: "Đóng",
    confirm: "Xác nhận",
    continue: "Tiếp tục",
    copy: "Sao chép",
    copyAll: "Sao chép tất cả",
    copied: "Đã chép!",
    copiedUrl: "Đã chép URL",
    create: "Tạo",
    delete: "Xóa",
    deleteSelected: "Xóa đã chọn",
    deleteSelectedConfirm: "Xóa đã chọn",
    disableSelected: "Tắt đã chọn",
    disableSelectedConfirm: "Tắt đã chọn",
    download: "Tải xuống",
    edit: "Sửa",
    enableSelected: "Bật đã chọn",
    enableSelectedConfirm: "Bật đã chọn",
    export: "Xuất",
    import: "Nhập",
    load: "Nạp",
    moreOptions: "Tùy chọn khác",
    open: "Mở",
    refresh: "Làm mới",
    remove: "Gỡ bỏ",
    reset: "Đặt lại",
    resetFilter: "Xóa bộ lọc",
    save: "Lưu",
    saveChanges: "Lưu thay đổi",
    selectAll: "Chọn tất cả",
    show: "Xem",
    unpin: "Bỏ ghim"
  },
  states: {
    adding: "Đang thêm...",
    creating: "Đang tạo...",
    loading: "Đang tải...",
    opening: "Đang mở...",
    saving: "Đang lưu...",
    modifiedAt: "Sửa lần cuối: {{date}}",
    none: "(không có)"
  },
  bulk: {
    actions: "Thao tác loạt",
    actionsCount: "Thao tác loạt ({{count}})",
    selectAll: "Chọn tất cả",
    clearSelection: "Bỏ chọn",
    invertSelection: "Đảo ngược chọn",
    duplicates: {
      other: "{{count}} mục trùng"
    },
    invalid: "{{count}} không hợp lệ",
    addedAll: "{{action}} {{count}} {{entity}}.",
    addedPartial: "{{action}} {{count}} · {{skipped}}.",
    addedNone: "Không thêm được {{entity}}: {{skipped}}."
  },
  sortFilter: {
    label: "Sắp xếp & Lọc",
    sortBy: "Sắp xếp theo",
    status: "Trạng thái",
    reset: "Đặt lại",
    asc: "Tăng",
    desc: "Giảm",
    all: "Tất cả",
    active: "Đang bật",
    disabled: "Đã tắt",
    paused: "Tạm dừng",
    oldest: "Cũ nhất",
    newest: "Mới nhất",
    aToZ: "A–Z",
    zToA: "Z–A"
  },
  modal: {
    close: "Đóng",
    closeWithKey: "Đóng (`)",
    closeWithKeys: "Đóng (` hoặc Esc)"
  },
  dialog: {
    usefulFor: "Hữu ích cho:",
    howToUse: "Cách sử dụng:",
    features: "Tính năng:",
    keyFeatures: "Tính năng nổi bật:"
  },
  counts: {
    selected: "Đã chọn {{count}}",
    active: "{{count}} đang bật",
    total: "Tổng {{count}}"
  },
  preview: {
    noItems: "Không có mục nào để hiển thị."
  }
} as const
