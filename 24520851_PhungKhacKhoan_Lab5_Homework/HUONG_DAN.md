# Hướng dẫn Lab 5 — Homework (step by step + giải nghĩa)

> Phùng Khắc Khoan — 24520851 — MSIS207.R11.CTTT

## 0. Chạy dự án
Cần MongoDB **replica set** (transaction và Change Streams đều bắt buộc).

```bash
npm install
cp .env.example .env
mongod --dbpath <thư mục> --replSet rs0     # Terminal 1 (hoặc Atlas, sửa MONGODB_URI)
npm run db:init                             # chỉ lần đầu với mongod local
npm run seed
npm run pusher:local                        # Terminal 2: Pusher giả lập
npm run auth:local                          # Terminal 3: Firebase Auth Emulator
npm run server                              # Terminal 4: http://localhost:3004
npm run dev                                 # Terminal 5: http://localhost:5176
npm test                                    # 36 test
npm run stress                              # 50 người, 200 request ủng hộ
```
Sau `npm run build`, server ở cổng 3004 phục vụ luôn giao diện.

## HW1 — Telemetry Reels Platform (`/reels`)
**File:** `server/endorse.js`, `server/models/AppealSignature.js`, `src/components/RecoilTelemetryHud.jsx`, `src/pages/ReelsPage.jsx`
1. Mỗi người ký một clip một lần: unique index `(reelId, voterHash)`. Lần hai trả **409**.
2. Kiểm tra "đã ký chưa" bằng `findOne` rồi mới ghi là sai khi có request song song; index để MongoDB tự chặn.
3. Chữ ký và `$inc` nằm trong cùng transaction.
4. HUD tính trạng thái NOMINAL / MARGINAL / DESYNC lúc render, không lưu state.
5. Lọc theo người chơi và vòng đấu cũng là derived state; chỉ clip đang thấy mới phát.

## HW2 — Agentic WebMCP Copilot (`/copilot`)
**File:** `src/agent/useCopilotTools.js`, `shared/appeal.js`, `src/components/ConsentDialog.jsx`, `public/llms.txt`

| Tool | Loại | Việc |
|---|---|---|
| `queryEvidenceTelemetry` | chỉ đọc | đọc telemetry của clip |
| `compareBanTimeline` | chỉ đọc | so clip với các mốc có nguồn báo |
| `draftCommunityAppeal` | ghi | hỏi người dùng rồi mới lưu nháp |

- Một schema Zod dùng ở ba nơi: mô tả tool, trình duyệt và server.
- Từ chối, nhấn Escape hoặc không có hộp thoại đều là không lưu.
- Thử với WebMCP thật: mở Chrome bằng `--enable-features=WebMCP`. Không có cờ thì dùng bảng agent giả lập trên trang.

## HW3 — Multi-Room Real-Time Chat (`/chat`)
**File:** `server/changeStream.js`, `server/routes/messages.js`, `src/hooks/useRealtimeRoom.js`, `src/styles/ChatWorkspace.css`
1. `POST` kèm token → MongoDB → Change Stream → kênh Pusher của đúng phòng.
2. Deps `[roomId, dispatch]`: 20 tin vẫn 1 WebSocket; đổi phòng thì đóng cái cũ, mở cái mới.
3. `@container chatWorkspace (max-width: 600px)`: danh sách phòng thành ngăn kéo.

## Deploy lấy URL (Render + Atlas + Pusher + Firebase)
1. **Atlas:** tạo cluster miễn phí, lấy `MONGODB_URI` có tên DB `lab5_homework`, cho phép IP của Render.
2. **Pusher Channels:** tạo app, lấy app id, key, secret, cluster.
3. **Firebase:** tạo dự án, bật đăng nhập Google, lấy cấu hình web app.
4. **Render:** New → Blueprint → chọn repo, **Blueprint Path** là `24520851_PhungKhacKhoan_Lab5_Homework/render.yaml`, điền các biến còn trống.
   Không đặt `PUSHER_LOCAL_PORT` và các biến `*_EMULATOR*`.
5. Firebase → Authentication → Settings → **Authorized domains**: thêm tên miền Render.
6. Đưa URI của Atlas vào `.env` ở máy, chạy `npm run seed` một lần.
7. Mở URL, đăng nhập bằng hai tài khoản và nhắn thử.

Khóa bí mật chỉ điền trên trang Render, không commit.
