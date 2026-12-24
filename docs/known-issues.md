# Vấn đề tồn đọng

Các vấn đề đã biết, chưa xử lý. Mỗi mục ghi nguyên nhân, phương án và việc cần làm để quay lại sau.

## Job đối soát coupon chưa được lên lịch (ghi nhận 2026-10-27)

`/api/incentives/reconcile` giải phóng các reservation coupon bị treo (đơn MoMo/VNPay không bao giờ
thanh toán), nhưng không có lịch nào gọi nó: không có trong `vercel.json`, workflow hay tài liệu. Hệ quả:
lượt dùng coupon của đơn online bỏ dở không bao giờ được trả lại.

- [x] Lên lịch hằng ngày 00:30 giờ VN (2026-10-27 qua cron Vercel; nay là timer `bakery-reconcile` trên VPS,
      xem [deployment-guide](./deployment-guide.md#scheduled-jobs-systemd-timers-on-the-vps)); route dùng
      `CRON_SECRET` khi không đặt `INCENTIVES_RECONCILE_TOKEN`.
- [x] Job chỉ giải phóng reservation của đơn MoMo/VNPay còn `PENDING` và đơn đã hủy. Trước đó nó giải phóng
      mọi reservation cũ hơn 30 phút, kể cả đơn COD/chuyển khoản đang chờ admin xác nhận — lượt coupon của
      các đơn đó sẽ không bao giờ được tính.
- [ ] Đơn MoMo/VNPay bỏ dở vẫn giữ tồn kho (job chỉ trả coupon, không hủy đơn). Xử lý khi bật thanh toán thật,
      có thể mở rộng `/api/cron/expire-unpaid-orders` cho hai phương thức này.

Đơn chuyển khoản chưa thanh toán đã có job riêng `/api/cron/expire-unpaid-orders` (chạy hằng ngày
00:00 giờ VN, hủy đơn sau `UNPAID_BANK_TRANSFER_TTL_HOURS`, trả kho và coupon).

## Đã xử lý: web chậm do DB đặt trên VPS (ghi nhận 2026-10-27, xong 12/2026)

Web từng chạy trên Vercel Singapore (`sin1`) trong khi Postgres nằm trên VPS ở Việt Nam, mỗi lượt khứ hồi
~100 ms nên route admin mất 2–3 giây. Đã chọn phương án chạy web trên VPS: web và Postgres chung mạng
Docker, Postgres không mở port ra Internet, traffic vào qua Cloudflare Tunnel. Vercel đã bỏ khỏi repo
(`vercel.json`, `@vercel/analytics`). Cách vận hành hiện tại: [deployment-guide](./deployment-guide.md).

- [ ] Tắt hẳn project trên Vercel (dashboard): bản deploy cũ `phuong-loan-bakery.vercel.app` vẫn chạy và
      vẫn trỏ tới DB cũ.

### Bảo mật VPS / DB

- [x] Redis đã bỏ (2026-10-27), không còn container Redis trên VPS.
- [x] Web dùng role Postgres riêng `bakery_app` chỉ có quyền DML trên `bakery_db` (2026-12-24).
- [x] `.env` trên VPS ở chế độ `600`.
- [ ] Đổi mật khẩu role `bakery` nếu nó trùng mật khẩu từng dùng cho VPS cũ.
