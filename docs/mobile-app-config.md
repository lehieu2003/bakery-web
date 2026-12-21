# Cấu hình khởi động app mobile (`/app-config.json`)

bakery-mobile tải `https://bakery.lehieu.dev/app-config.json` mỗi lần mở app (file tĩnh `public/app-config.json`), qua thư viện `lehieu_app_guard`.

| Trường | Tác dụng |
|---|---|
| `maintenance.enabled: true` | Chặn app, hiện "Đang bảo trì" + `maintenance.message` (tuỳ chọn) và nút "Thử lại" |
| `platforms.android.minimum_version` | App thấp hơn bản này bị chặn, buộc cập nhật qua `store_url` |
| `platforms.android.latest_version` | App thấp hơn bản này thấy hộp thoại "Đã có phiên bản mới"; "Để sau" ẩn 1 ngày |
| `store_url` | Link mở khi bấm cập nhật (hiện là trang GitHub Release mới nhất có file APK) |
| `update_message` | Thay câu mặc định trong màn hình/hộp thoại cập nhật |

Mọi trường đều tuỳ chọn; `null` = không áp quy tắc. Thêm `platforms.ios` cùng dạng khi có bản iOS.

## Quy tắc khi sửa

- File tĩnh → **sửa xong phải deploy web** mới có hiệu lực. App đọc lại ở lần mở sau.
- **Phát hành app mới**: nâng `latest_version` lên bản vừa phát hành *sau khi* APK đã có trên Release — nâng trước thì người dùng bị mời tải một bản chưa có.
- Chỉ nâng `minimum_version` khi bản cũ thực sự không dùng được nữa (API đổi không tương thích).
- App không đọc được file (mất mạng, lỗi 5xx, JSON hỏng) → dùng bản đọc được gần nhất; chưa từng đọc được → mở bình thường. Xoá file (404) = không quy tắc nào.
- `tests/mobile-app-config.test.ts` kiểm tra định dạng (`pnpm test`).
