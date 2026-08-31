Khi trigger tiện ích trên 1 tab thì nó chặn mọi thao tác redirect trong tab đến khi tắt thì sao?
Kiểu trang A muốn quảng bá trang B và tự redirect nội bộ sang trang B -> chặn hết, ép giữ nguyên url gốc trước khi trigger.

------>

Đúng, **ý tưởng này khả thi**, và còn đơn giản hơn việc duy trì danh sách rule nếu extension chỉ cần một chế độ kiểu **"Lock current page / Anti-redirect"** cho một tab.

Bạn có thể thiết kế UX như:

```text
User đang ở:
A.com/article

        ↓ bật extension

🔒 Redirect Lock: ON
Locked URL:
A.com/article

        ↓

A.com → B.com
A.com → C.com
A.com → A.com/redirect
A.com → tracker.com
        ↓
      BLOCK

Tab vẫn bị giữ ở:
A.com/article
```

### Nhưng có một vấn đề quan trọng

**Không nên chỉ dùng `webNavigation` để làm việc này.**

`webNavigation` rất tốt để **quan sát** navigation, nhưng khi `onBeforeNavigate` được gọi thì navigation đã nằm trong quá trình xử lý của browser. Nó không phải API interception mà bạn có thể đơn giản:

```js
onBeforeNavigate(() => {
  return false // cancel
})
```

Chrome không hoạt động như vậy.

Thay vào đó, với Chromium/Manifest V3, có thể dùng **DNR dynamic rules** và bật/tắt rule theo từng tab bằng `tabIds`.

Ý tưởng:

```text
Extension OFF
     │
     ▼
Không có rule

Extension ON tại tab 123
     │
     ▼
Thêm dynamic rule
     │
     ▼
main_frame + tabId = 123
     │
     ▼
BLOCK navigation
```

DNR có điều kiện `tabIds`, nên về mặt kiến trúc có thể giới hạn rule vào **đúng tab mà người dùng vừa kích hoạt**, thay vì ảnh hưởng toàn bộ browser.

---

## Tuy nhiên: "giữ nguyên URL gốc" cần hiểu hơi khác

Giả sử:

```text
A.com
  │
  │ HTTP 302
  ▼
B.com
```

Nếu rule block request tới `B.com` **trước khi browser commit navigation**, trang A có thể vẫn còn đó.

Đây chính xác là thứ bạn muốn:

```text
┌──────────────────────────────┐
│ A.com                         │
│                              │
│      Nội dung trang A        │
│                              │
└──────────────────────────────┘

          ↓ redirect

       B.com

          ↓

      🚫 BLOCK

          ↓

┌──────────────────────────────┐
│ A.com                         │
│                              │
│      Nội dung trang A        │
│                              │
└──────────────────────────────┘
```

**Không cần redirect ngược từ B → A.**

Đây là điểm rất quan trọng.

Nếu để browser đi tới B rồi extension mới phát hiện:

```text
A → B → phát hiện → A
```

thì trải nghiệm sẽ tệ hơn:

- URL có thể nháy sang B.
- Trang A có thể bị unload.
- History có thể bị thay đổi.
- JavaScript state của A có thể mất.
- Có thể xuất hiện flash của trang B.

Tốt nhất là:

```text
A → [BLOCK B]
```

ngay từ đầu.

---

## Nhưng "chặn mọi redirect" có một cái bẫy

Không phải mọi navigation đều nên được coi là redirect.

Ví dụ user click:

```text
A.com
  ↓
user click link
  ↓
B.com
```

Bạn nói **"chặn mọi thao tác redirect"**, nhưng nếu block toàn bộ `main_frame` navigation thì extension sẽ không phân biệt:

```text
HTTP redirect
```

với:

```text
user click link
```

Khi đó:

> 🔒 Redirect Lock ON

sẽ biến thành:

> 🔒 **Navigation Lock ON**

và user click bất kỳ link nào cũng bị block.

Nếu đúng ý bạn là **"khi bật thì tab tuyệt đối không được rời URL hiện tại, bất kể nguyên nhân"**, thì thực ra đây lại là một tính năng rất rõ ràng và dễ hiểu:

### Tab Lock

```text
Locked:
https://A.com/article

Block:
✓ HTTP redirect
✓ JavaScript location
✓ location.replace()
✓ meta refresh
✓ form navigation
✓ link click
✓ window.location
✓ server-side redirect
✓ navigation từ iframe → top-level
```

Chỉ có một exception:

```text
Extension OFF
       ↓
navigation hoạt động bình thường
```

---

## Và đây mới là UX mình nghĩ rất hay

Thay vì popup hỏi từng redirect:

**Toolbar button:**

```text
🔓
```

bấm vào:

```text
🔒 Tab locked
```

Extension lưu:

```js
{
    tabId: 123,
    lockedUrl: "https://example.com/article"
}
```

Sau đó mọi navigation của tab 123 bị chặn.

Bấm lại:

```text
🔓 Unlock
```

→ gỡ rule → browser hoạt động bình thường.

---

### Nhưng cần xử lý một trường hợp đặc biệt

Giả sử A redirect qua nhiều bước:

```text
A
 ↓
redirector.com
 ↓
tracker.com
 ↓
B
```

Nếu block **ngay navigation đầu tiên**, bạn giữ được A.

Đó là lý tưởng.

Nhưng nếu redirect xảy ra bên trong một document đã được load rồi, chẳng hạn JavaScript:

```js
setTimeout(() => {
  location.href = "B.com"
}, 5000)
```

thì browser mới tạo navigation request sau 5 giây.

DNR vẫn có thể chặn navigation đó:

```text
A document
   │
   │ 5 seconds
   ▼
location.href = B
   │
   ▼
DNR
   │
   └── 🚫
```

A không cần bị unload trước.

---

## Một điểm nữa: History

Nếu làm đúng ở tầng request:

```text
A → BLOCK → B
```

thì tốt hơn rất nhiều so với:

```text
A → B → goBack()
```

Vì bạn không tạo ra chuỗi history kiểu:

```text
A
B
A
B
A
```

Extension chỉ đơn giản **không cho navigation thành công**.

---

## Nếu làm Chrome extension

Mình sẽ chia thành 3 thành phần:

```text
manifest.json
│
├── service_worker.js
│     ├── tab lock state
│     ├── dynamic DNR rules
│     └── tab lifecycle
│
├── popup/
│     └── bật/tắt lock
│
└── content script (optional)
      └── UI thông báo "Navigation blocked"
```

Rule có thể conceptual như:

```text
condition:
    resourceType = main_frame
    tabIds = [123]

action:
    block
```

Khi user bật:

```text
addRule(tabId = 123)
```

Khi user tắt:

```text
removeRule(tabId = 123)
```

Khi tab đóng:

```text
cleanup state
cleanup rule
```

---

**Và nếu mục tiêu của bạn chính xác là "đóng băng một tab tại URL hiện tại" thì mình còn thích thiết kế này hơn việc gọi nó là Anti-Redirect.**

Nó trở thành một tính năng rất rõ:

> **🔒 Freeze Tab — giữ tab này ở đúng document hiện tại.**

Bật → trang không thể tự chuyển đi **và cũng không thể bị click sang trang khác**. Tắt → mọi thứ trở lại bình thường.

Nếu chỉ muốn chống **tự động redirect** nhưng vẫn cho user click link bình thường, thì cần thêm logic phân biệt navigation do user với navigation do website gây ra; lúc đó kiến trúc sẽ phức tạp hơn đáng kể.
