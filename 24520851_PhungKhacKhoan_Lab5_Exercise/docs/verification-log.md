# Nhật ký kiểm chứng — Lab 5 Exercise (2026-12-13)

Môi trường: Windows 11, Node 24, Chrome 158, MongoDB 8.0.4 (replica set 1 node), Firebase Auth Emulator,
máy chủ Pusher giả lập `npm run pusher:local` (client `pusher-js` và thư viện server `pusher` là bản thật).

## Test tự động
`npm test`: 12 file, 44 test đạt.

## Sprint 1 — Profiler (dev)
Đặt lại bộ đếm, bấm trang 2 → 3 → 4: `ThemeToggle = 0`, `EvidenceGrid = 3`.
Màn hình 420px không bị tràn ngang.

## Sprint 2 — Reels
```
mở trang                     -> chỉ clip 1 phát
cuộn nhanh qua 5 clip        -> chỉ clip 6 phát, các clip khác dừng
tốc độ khung hình clip 2     -> 57 fps (đo bằng requestVideoFrameCallback, Chrome headless có GPU)
bấm ủng hộ 5 lần             -> tăng đúng 5
```
`npm run stress` (MongoDB thật):
```
$inc qua API      : 200 request, 200 trả 200, 400 -> 600 (tăng 200)
đọc-sửa-save()    : 200 lượt, 0 -> 1 (mất 199 lượt)
```

## Sprint 3 — Chat (bản production)
```
gửi 10 tin                   -> 1 WebSocket, 10 tin live, chưa đóng lần nào
npm run burst (50 tin / 2 s) -> vẫn 1 WebSocket, 60 tin live
đổi phòng                    -> socket cũ đóng, mở 1 socket mới
agent gọi sendSupportMessage -> hộp thoại mở, focus ở "Từ chối"; Escape: không gửi; Đồng ý: gửi, có nhãn "gửi qua agent"
POST với token sai           -> 401
```
Dev có `StrictMode` nên effect chạy 2 lần: bộ đếm "đã tạo" là 2 nhưng "đang mở" vẫn là 1. Đo chính thức trên bản build.

## WebMCP thật của Chrome
Chạy Chrome với `--enable-features=WebMCP`: `document.modelContext.getTools()` trả về 2 tool đúng `readOnlyHint`,
`executeTool(searchEvidenceClips)` trả kết quả, `executeTool(sendSupportMessage)` mở hộp thoại, từ chối thì reject.
Chrome chỉ báo "Tool execution failed." cho agent, không chuyển nội dung lỗi của tool.

## Lighthouse 
| URL | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| `/evidence` | 100 | 100 | 96 | 100 |
| `/reels` | 100 | 100 | 100 | 100 |
| `/chat` | 96 | 100 | 100 | 100 |

## Chưa kiểm chứng
- Chưa chạy với tài khoản Pusher và dự án Firebase thật (cần khóa của người dùng). Đổi sang bản thật chỉ cần sửa `.env`.
- Chưa thử với trình đọc màn hình thật (NVDA).
- `npm audit` báo lỗ hổng trong driver MongoDB đi kèm Mongoose 8; bản vá nằm ở Mongoose 9. Giữ Mongoose 8 theo yêu cầu đề.
