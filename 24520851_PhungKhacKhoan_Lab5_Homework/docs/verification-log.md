# Nhật ký kiểm chứng — Lab 5 Homework (2026-12-13)

Môi trường: Windows 11, Node 24, Chrome 158, MongoDB 8.0.4 (replica set 1 node), Firebase Auth Emulator,
máy chủ Pusher giả lập `npm run pusher:local`. Chạy bản build do Express phục vụ ở `http://localhost:3004`.

## Test tự động
`npm test`: 10 file, 36 test đạt.

## HW1 — Reels
`npm run stress` (MongoDB thật):
```
200 request từ 50 người   -> thành công 50, trùng (409) 150
endorsements = 50, số chữ ký = 50
clip không tồn tại        -> missing, chữ ký mồ côi = 0
```
Trình duyệt: bấm ủng hộ 0 → 1; gửi lại → 409 "Bạn đã ký ủng hộ clip này rồi."; F5 nút vẫn ở trạng thái đã ký.
Lọc TanVuu + Chung kết → 2 clip.

## HW2 — Copilot (WebMCP thật, Chrome bật `--enable-features=WebMCP`)
```
getTools()                        -> 3 tool, đúng readOnlyHint
nội dung có ký tự ẩn + câu lệnh lạ -> hộp thoại hiện cảnh báo
Từ chối                           -> { status: "denied" }, 0 bản nháp
Đồng ý                            -> { status: "staged" }, 1 bản nháp
```

## HW3 — Chat hai phòng (hai trình duyệt)
```
20 tin                  -> 1 WebSocket, 20 tin live, mỗi bên 20 bong bóng
gửi ở phòng B           -> phòng A nhận 0
đổi phòng               -> socket cũ đóng, mở 1 socket mới
token giả               -> 401
420px                   -> không tràn ngang, ngăn kéo mở/đóng đúng aria-expanded, nút ≥ 44px
```
Khi đổi phòng, console có cảnh báo "WebSocket is already in CLOSING or CLOSED state." từ `pusher-js`; chưa tìm nguyên nhân, không thấy ảnh hưởng tới số socket.

## Lighthouse 13.8 (báo cáo trong `docs/lighthouse`)
| URL | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| `/reels` | 92 | 100 | 100 | 100 |
| `/copilot` | 75 | 100 | 100 | 100 |
| `/chat` | 86 | 100 | 100 | 100 |

Performance dao động giữa các lần chạy (lần trước 96 / 82 / 85) vì đo trên máy cá nhân.

## Chưa kiểm chứng
- Chưa deploy lên Render và chưa chạy với tài khoản Atlas, Pusher, Firebase thật. Các bước ở `HUONG_DAN.md`.
- Chưa thử với trình đọc màn hình thật (NVDA).
- `npm audit` báo lỗ hổng trong driver MongoDB của Mongoose 8; bản vá nằm ở Mongoose 9. Giữ Mongoose 8 theo đề.
