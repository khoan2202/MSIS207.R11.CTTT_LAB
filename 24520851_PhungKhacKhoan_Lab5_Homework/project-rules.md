# Quy tắc dự án Lab 5 — Homework

Kế thừa toàn bộ quy tắc của `24520851_PhungKhacKhoan_Lab5_Exercise/project-rules.md`, thêm:

## Nội dung vụ việc
- Himass và TanVuu là người thật. Chỉ ghi sự kiện có nguồn báo kèm link, dùng lời văn trung lập.
- Clip và telemetry là **dữ liệu mô phỏng**, luôn có nhãn. Không trình bày như bằng chứng thật.

## Ký ủng hộ (HW1)
- Một tài khoản ký một clip đúng một lần, do unique index của MongoDB đảm bảo, không dựa vào kiểm tra ở client.
- Thêm chữ ký và `$inc` nằm trong cùng transaction.

## Agent (HW2)
- Schema Zod dùng chung cho `inputSchema`, client và server.
- Văn bản không tin cậy phải qua `inspectUntrusted()`; nội dung từ agent và chat chỉ render dạng chữ.
- Tool ghi: kiểm tra → xin phép → gọi mạng. Từ chối thì không có thay đổi nào.

## Chat (HW3)
- Đúng 1 WebSocket. Layout đổi bằng `@container`, không dùng media query theo màn hình.
- Vùng chạm ≥ 44×44px, tương phản ≥ 4.5:1.

## Bí mật
- `.env` không commit. Biến mới phải có trong `.env.example` với giá trị giả.
