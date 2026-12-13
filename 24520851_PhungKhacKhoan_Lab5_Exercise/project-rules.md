# Quy tắc dự án Lab 5 — Exercise

## Công nghệ
- React 19 + Vite, React Router v7, `lucide-react`, CSS thuần + CSS Modules.
- Express 5 + Mongoose 8 (async/await), MongoDB replica set (Change Streams).
- `pusher` (server) + `pusher-js` (client), Firebase Modular SDK (v10+), `firebase-admin`.
- Vitest + Testing Library + Supertest.

## Vòng lặp Contract-First
Contract → test → code → kiểm tra → commit. Mỗi task hoàn chỉnh = 1 commit.

## State
- Reducer thuần: không gọi mạng, không chạm DOM, không `Date.now()` bên trong.
- Tách `AppStateContext` và `AppDispatchContext`. Component chỉ gửi action thì **không** đọc state.
- Dữ liệu suy ra được (lọc, phân trang, tổng trang) tính lúc render, cấm đồng bộ bằng `useEffect`.
- Key luôn là `_id`, không dùng index.

## Real-time
- Effect socket chỉ phụ thuộc `[roomId, dispatch]`, cấm đưa `messages` vào.
- Cleanup đủ 3 bước: `unbind_all()` → `unsubscribe()` → `disconnect()`.

## Backend
- Bộ đếm chỉ tăng bằng `$inc`. Cấm đọc-sửa-`save()`.
- Express 5 tự chuyển promise reject sang error handler, không cần `try/catch + next(err)`.
- Route ghi dữ liệu phải qua `verifyFirebaseToken`; tên và uid lấy từ token, không lấy từ body.

## Agentic Web
- Tool chỉ đọc khai báo `readOnlyHint: true`. Tool ghi bắt buộc `await client.requestUserInteraction()` trước khi gọi mạng.
- Luôn kiểm tra trình duyệt có hỗ trợ WebMCP, gỡ tool khi unmount.

## Bí mật
- Khóa chỉ nằm trong `.env` (đã gitignore). Biến `VITE_*` là công khai, không đặt secret vào đó.

## Cấm dùng
`react-ticker`, Material-UI v4, `styled-components`, `phosphor-react`, Firebase v8 namespace, callback Mongoose.
