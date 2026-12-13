# Hướng dẫn Lab 5 — Exercise (step by step + giải nghĩa)

> Phùng Khắc Khoan — 24520851 — MSIS207.R11.CTTT

## 0. Chạy dự án
Sprint 1 chạy không cần server. Sprint 2 và 3 cần MongoDB **replica set** (Change Streams bắt buộc).

```bash
npm install
cp .env.example .env
mongod --dbpath <thư mục> --replSet rs0     # Terminal 1 (hoặc dùng Atlas, sửa MONGODB_URI)
npm run db:init                             # chỉ lần đầu, khi dùng mongod local
npm run seed
npm run pusher:local                        # Terminal 2: Pusher giả lập
npm run auth:local                          # Terminal 3: Firebase Auth Emulator
npm run server                              # Terminal 4: API http://localhost:3003
npm run dev                                 # Terminal 5: http://localhost:5175
npm test                                    # 44 test
npm run stress                              # 200 lượt ủng hộ đồng thời
npm run burst -- 50 2000                    # 50 tin trong 2 giây
```
**Dùng Pusher/Firebase thật:** điền khóa vào `.env`, xóa `PUSHER_LOCAL_PORT`, `VITE_PUSHER_LOCAL_PORT`,
`FIREBASE_AUTH_EMULATOR_HOST`, `VITE_FIREBASE_AUTH_EMULATOR`.

## Ex 0.1 — Pure useReducer & Split Context
**File:** `src/context/appReducer.js`, `src/context/AppProvider.jsx`, `src/components/ThemeToggle.jsx`
1. `appReducer(state, action)` thuần: cùng đầu vào luôn cho cùng kết quả, không fetch, không chạm DOM.
2. Hai context: `AppStateContext` (đổi thường xuyên) và `AppDispatchContext` (không bao giờ đổi).
3. `ThemeToggle` chỉ lấy `dispatch` nên không render lại khi state đổi.
4. `dataset.theme` cập nhật trong `useEffect([theme])`, nằm ngoài reducer.

## Ex 0.2 — Phân trang không useEffect & Container Query
**File:** `src/components/evidenceView.js`, `EvidenceGrid.jsx`, `src/style.css`
- `totalPages` và `items` tính lúc render từ `evidenceList + filterTag + search + currentPage`.
  Lưu chúng vào state rồi đồng bộ bằng `useEffect` sẽ render hai lần và có lúc hiện dữ liệu cũ.
- Đổi bộ lọc thì reducer đặt `currentPage = 1` trong cùng action.
- `@container evidence (min-width: …)`: lưới đổi cột theo bề rộng khung chứa, không theo màn hình.

## Sprint 1 — Dashboard
`RenderProbe` bọc `<Profiler>` để đếm số lần commit. Bấm chuyển trang: ThemeToggle 0, EvidenceGrid tăng 1 mỗi lần.

## Ex 1.1 — Reels 60fps
**File:** `src/components/ReelCard.jsx`, `Ticker.jsx`, `src/styles/Reels.css`
- `IntersectionObserver({ threshold: 0.75 })`: thấy ≥ 75% thì `play()`, ngược lại `pause()`; cleanup `disconnect()`.
- `play()` trả Promise, bị chặn autoplay thì chuyển sang tắt tiếng rồi phát lại.
- Chữ chạy dùng `translate3d` (GPU); `prefers-reduced-motion` thì đứng yên.

## Ex 1.2 — Express 5 & `$inc`
**File:** `server/models/EvidenceReel.js`, `server/routes/reels.js`
- `$inc` thực hiện trong MongoDB nên không mất lượt khi nhiều người bấm cùng lúc.
- `endorsements: { type: Number, default: 0, min: 0 }` thay cho `likes: String`.
- Express 5 tự bắt lỗi async; id sai định dạng → 400, không tồn tại → 404.

## Ex 2.1 — Hết rò WebSocket & Firebase Modular
**File:** `src/hooks/useRealtimeRoom.js`, `src/lib/firebase.js`
- Deps `[roomId, dispatch]`. Đưa `messages` vào deps thì mỗi tin tới lại đóng mở socket một lần.
- Cleanup: `unbind_all` → `unsubscribe` → `disconnect`.
- Mỗi lần đăng ký thành công thì tải lại lịch sử để bù tin lỡ lúc mất mạng; reducer khử trùng theo `_id`.

## Ex 2.2 — Change Streams & API có xác thực
**File:** `server/changeStream.js`, `server/middleware/verifyFirebaseToken.js`, `server/routes/messages.js`
- Luồng: `POST` → MongoDB → Change Stream → Pusher → mọi trình duyệt.
- Lỗi stream thì mở lại từ `resumeToken`, không mất tin.
- Tên và uid lấy từ token đã xác thực. `firebase-admin` chỉ cần `projectId` để kiểm tra token, không cần file khóa bí mật.

## Ex 3.1 — WebMCP chỉ đọc
**File:** `src/agent/modelContext.js`, `src/hooks/useEvidenceMcp.js`
- `searchEvidenceClips({ player })` với `readOnlyHint: true`, gỡ khi unmount.
- Thử với WebMCP thật: mở Chrome bằng cờ `--enable-features=WebMCP`. Không có cờ thì dùng bảng "Agent giả lập" ở `/chat`.

## Ex 3.2 — Human-in-the-loop, llms.txt
**File:** `src/agent/consent.js`, `src/components/ConsentDialog.jsx`, `src/hooks/useWebMcpChatTools.js`, `public/llms.txt`
- Thứ tự: kiểm tra đầu vào → hỏi người dùng → gọi mạng. Từ chối, Escape hoặc không có hộp thoại đều là không gửi.
- Giao diện dùng CSS Modules và `lucide-react` thay `styled-components` và `phosphor-react`.

## Live Defense
| Thử thách | Ở đâu |
|---|---|
| A. Split Context | `/defense`, bấm "Tăng trang": các thẻ không liên quan render 0 lần |
| B. Filter & Pagination | `/evidence`, `EvidenceGrid.jsx` không có `useEffect` |
| C. 50 tin trong 2 giây | mở `/chat`, chạy `npm run burst -- 50 2000` |
| D. Consent Guard | `/defense`, tool `mutateReelTelemetry` |
