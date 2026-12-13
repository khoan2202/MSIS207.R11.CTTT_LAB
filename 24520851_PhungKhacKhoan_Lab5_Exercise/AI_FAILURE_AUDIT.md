# AI Failure Audit — Lab 5 Exercise

Ghi lại code do AI sinh ra hoặc code mẫu trong slide **không chạy đúng**, nguyên nhân và cách sửa đã kiểm chứng.

## A. Lỗi trong code mẫu của đề

### 1. `navigator.modelContext` không còn tồn tại (slide 3.1, 27)
**Bằng chứng:** Chrome 158 bật `--enable-features=WebMCP`: `"modelContext" in navigator` là `false`, `"modelContext" in document` là `true`.
Viết đúng theo slide thì guard `if (!("modelContext" in navigator)) return` luôn thoát, tool không bao giờ được đăng ký và cũng không có lỗi nào hiện ra.
Đặc tả hiện tại còn đổi: `parameters` → `inputSchema`, `readOnlyHint` → `annotations.readOnlyHint`, bỏ `unregisterTool()` (gỡ bằng `AbortSignal`), bỏ `requestUserInteraction()`.
**Sửa:** `src/agent/modelContext.js` hỗ trợ cả hai phiên bản API.

### 2. Xin phép xong nhưng không xem câu trả lời (slide 27, 31)
```js
await client.requestUserInteraction({ reason: "..." }); // bỏ qua kết quả
return api.post("/chat", params);                       // vẫn gửi dù người dùng từ chối
```
**Sửa:** `if (!confirmed) throw ...` trước khi gọi mạng. Không có hộp thoại nào trên trang thì mặc định từ chối.
Test: `tests/agent-consent.test.jsx`.

### 3. `parameters: { roomId: 'string' }` không phải JSON Schema (slide 27)
Agent không biết trường nào bắt buộc. **Sửa:** schema đầy đủ `type/properties/required/enum`, và vẫn tự kiểm tra lại trong `execute` vì schema chỉ là gợi ý.

### 4. `useRealtimeRoom(roomId, onMessage)` giữ callback cũ (slide 2.1)
Deps `[roomId]` nhưng dùng `onMessage` từ lần render đầu, nên state trong callback bị cũ; thêm `onMessage` vào deps thì socket lại mở lại liên tục.
**Sửa:** dùng `dispatch` (không bao giờ đổi) như slide 26. Test 50 tin: 1 client, 0 lần teardown.

### 5. Tên sự kiện không khớp giữa các slide
Slide 2.1/2.2 dùng `chat-message`, slide 26 dùng `new-message`. Ghép hai mẫu lại thì không nhận được tin nào và không báo lỗi.
**Sửa:** một hằng số `CHAT_EVENT` trong `shared/chatRules.js` cho cả hai phía.

### 6. Change Stream phát không đúng thứ tự và không tự phục hồi (slide 2.2)
Handler `async` chạy chồng nhau: tin trước gửi chậm thì tin sau tới trước. Khi stream lỗi thì dừng hẳn.
**Sửa:** hàng đợi tuần tự và mở lại bằng `resumeAfter`. Test: `tests/messages-api.test.js`.

### 7. `next()` nằm trong `try` của middleware xác thực (slide 32)
Lỗi đồng bộ của route phía sau có nguy cơ bị hiểu nhầm thành 401. **Sửa:** đưa `next()` ra ngoài `try`.

### 8. `try/catch + next(err)` thừa trong Express 5 (slide 1.2)
Express 5 tự chuyển promise reject sang error handler. **Sửa:** bỏ `try/catch`. Test: DB reject → 500, không lộ connection string.

### 9. ThemeToggle vẫn render lại dù đã tách context
Nếu ThemeToggle đọc `state.theme` thì nó nằm trong nhóm đọc `AppStateContext`, nên đổi trang vẫn render lại.
**Sửa:** chỉ dùng `dispatch`, icon đổi bằng CSS theo `data-theme`. Profiler: đổi trang 3 lần, ThemeToggle 0, EvidenceGrid 3.

## B. Lỗi phát sinh khi làm bài

### 10. Đọc-sửa-`save()` làm mất cập nhật
Đối chứng trên MongoDB thật: 200 lượt đồng thời chỉ còn 1–2. `$inc`: tăng đúng 200 (`npm run stress`).

### 11. `?player[$ne]=x` thành toán tử Mongo
Đưa thẳng `req.query` vào `find()` là NoSQL injection. **Sửa:** chỉ nhận giá trị kiểu chuỗi.

### 12. CORS chặn bản preview
API chỉ cho phép cổng 5175 nên bản build ở cổng 4175 không gọi được. **Sửa:** `CLIENT_ORIGIN` nhận nhiều nguồn cách nhau bằng dấu phẩy.

### 13. Nhảy cấp heading (Lighthouse `heading-order`)
Thẻ clip dùng `<h3>` ngay sau `<h1>`. **Sửa:** `<h2>`, Accessibility 98 → 100.

### 14. `llms.txt` hiện sai dấu tiếng Việt
Vite trả file `.txt` không có `charset`. **Sửa:** middleware nhỏ trong `vite.config.js` đặt `charset=utf-8`. Khi đưa lên host tĩnh cần kiểm tra lại header này.

## C. Năm lỗi đề yêu cầu theo dõi (slide 29)
| Lỗi | Trạng thái trong repo |
|---|---|
| `messages` trong deps của socket | Không có; deps là `[roomId, dispatch]` |
| Firebase v8 namespace | Không có; chỉ import từ `firebase/app`, `firebase/auth` |
| Callback Mongoose, `useNewUrlParser` | Không có |
| `react-ticker`, MUI v4 | Không cài; dùng `@keyframes marquee` |
| Tool ghi không xin phép | Không có; cả 2 tool ghi đều qua `requestUserInteraction` |
