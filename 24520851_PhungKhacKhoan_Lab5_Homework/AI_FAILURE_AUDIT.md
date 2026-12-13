# AI Failure Audit — Lab 5 Homework

Ghi lại chỗ code mẫu trong slide hoặc code AI sinh ra **không đúng**, nguyên nhân và cách sửa.

## A. Lỗi trong code mẫu của đề

### 1. `sha256(req.ip + uid)` cho phép ký hai lần (slide 30)
Đổi từ Wi-Fi sang 4G là IP đổi, hash đổi, unique index không chặn được. Băm thường còn cho phép dò ngược uid nếu lộ DB.
**Sửa:** `HMAC-SHA256(VOTER_HASH_SECRET, uid)` trong `server/endorse.js`; uid lấy từ Firebase token đã xác thực.

### 2. Ghi chữ ký và tăng đếm là hai lệnh rời (slide 30)
Lỗi ở giữa thì có chữ ký nhưng số ủng hộ không tăng. **Sửa:** gói trong một transaction; clip không tồn tại thì hủy cả hai.
Kiểm chứng: `npm run stress`, 200 request của 50 người → 50 thành công, 150 lần 409, `endorsements = chữ ký = 50`.

### 3. Hai slide gọi hai endpoint khác nhau
Slide 19 dùng `PATCH /endorse`, slide 30 dùng `POST /signatures`. **Sửa:** cả hai dùng chung một handler nên luật chống trùng giống nhau.

### 4. Unique index có thể chưa kịp tạo khi server nhận request
Mongoose tạo index ở nền. **Sửa:** `initModels` đợi index xong rồi mới `listen`.

### 5. Hỏi ý kiến nhưng bỏ qua câu trả lời (slide 31)
`await client.requestUserInteraction(...)` không kiểm tra kết quả, từ chối vẫn ghi. **Sửa:** `if (!approved) return { status: "denied" }`.

### 6. `import { client } from '@webmcp/runtime'` và thiếu `inputSchema` (slide 31)
Không dùng gói này; chưa kiểm chứng được gói có đúng là của WebMCP hay không.
**Sửa:** dùng API có sẵn của Chrome qua `src/agent/modelContext.js`, schema sinh từ Zod nên mô tả và kiểm tra luôn khớp nhau.

### 7. `navigator.modelContext` không còn (slide 31)
Chrome 158 bật cờ WebMCP chỉ có `document.modelContext`. **Sửa:** lớp adapter nhận cả hai.

### 8. `aria-expanded` đặt trên chính ngăn kéo (slide 32)
Thuộc tính này phải nằm ở nút điều khiển. **Sửa:** nút có `aria-expanded` và `aria-controls`; ngăn kéo dùng `data-open` cho CSS.

## B. Lỗi phát sinh khi làm bài

### 9. Ném lỗi khi người dùng từ chối
Chrome thay mọi lỗi của tool bằng "Tool execution failed.", agent không biết lý do và có thể thử lại. **Sửa:** trả `{ status: "denied", message }`.

### 10. `<output>` cho số lượt ủng hộ
`<output>` có sẵn `role="status"`, mỗi thẻ clip thành một vùng thông báo riêng. Test phát hiện. **Sửa:** `<p>` kèm nhãn ẩn.

### 11. Nút "Phòng" hiện cả trên desktop
`button:has(svg):not(.icon-button)` có độ ưu tiên cao hơn `.drawer-toggle`, ghi đè `display: none`. Test jsdom không thấy, chỉ thấy khi nhìn ảnh chụp.
**Sửa:** `.chat-head .drawer-toggle`, độ ưu tiên (0,2,0) cao hơn (0,1,2).

### 12. Tin vào bộ lọc prompt injection
`inspectUntrusted` chỉ bắt ký tự ẩn và vài mẫu câu, viết khác đi là lọt. Vì vậy nó chỉ **gắn cờ** trong hộp thoại;
lớp bảo vệ thật là người dùng phải bấm đồng ý và server tự kiểm tra lại dữ liệu.

## C. Nội dung vụ việc
AI dễ bịa thêm mốc thời gian. Repo chỉ ghi hai sự kiện có nguồn báo, không kết luận ai đúng ai sai:
- [KRAFTON cấm vĩnh viễn hai tuyển thủ](https://www.invenglobal.com/articles/26456/krafton-permanently-bans-2-stream-sniping-players-officially-apologizes-to-soopi)
- [Hai đội phản đối án cấm](https://www.invenglobal.com/articles/26457/teams-of-himass-and-tanvuu-object-to-permanent-pubg-bans)

Clip và số liệu telemetry là **mô phỏng**, có ghi rõ trên giao diện.
