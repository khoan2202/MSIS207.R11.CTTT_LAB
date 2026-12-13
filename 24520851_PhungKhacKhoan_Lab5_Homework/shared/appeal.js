import { z } from "zod";

// Một schema cho ba nơi: inputSchema của tool, kiểm tra ở client và kiểm tra lại ở server.
export const REQUESTED_ACTIONS = {
  "review-penalty": "Xem xét lại mức phạt",
  "publish-evidence": "Công bố căn cứ xử phạt",
  "clarify-rules": "Làm rõ quy định",
};

export const reelIdSchema = z.string().regex(/^[0-9a-f]{24}$/, "reelId phải gồm 24 ký tự hex.");

export const appealSchema = z.strictObject({
  reelId: reelIdSchema,
  requestedAction: z.enum(Object.keys(REQUESTED_ACTIONS), "requestedAction không hợp lệ."),
  summary: z.string("summary phải là chuỗi.").trim().min(20, "Nội dung tối thiểu 20 ký tự.").max(600, "Nội dung tối đa 600 ký tự."),
});

export const firstIssue = (error) => error.issues[0].message;

const SUSPICIOUS = [
  /ignore (all |any )?(previous|prior|above)/i,
  /bỏ qua (mọi |các |tất cả )?(chỉ dẫn|hướng dẫn|lệnh)/i,
  /system prompt|developer message/i,
  /(không cần|đừng|without) (hỏi|xin phép|xác nhận|asking|confirmation)/i,
];

// Văn bản do agent hoặc người lạ cung cấp:
// - bỏ ký tự điều khiển, zero-width và đảo chiều chữ (dùng để giấu nội dung với mắt người);
// - gắn cờ câu giống chỉ dẫn cho AI để người duyệt chú ý.
// Đây chỉ là lớp phụ. Lớp bảo vệ chính là cổng xin phép và việc không bao giờ thực thi nội dung văn bản.
export function inspectUntrusted(raw) {
  const text = raw.normalize("NFC").replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/g, "");
  const flags = [];
  if (text !== raw.normalize("NFC")) flags.push("Có ký tự ẩn (đã loại bỏ)");
  if (SUSPICIOUS.some((re) => re.test(text))) flags.push("Có câu giống chỉ dẫn điều khiển AI");
  if (/https?:\/\//i.test(text)) flags.push("Có đường link");
  return { text, flags };
}
