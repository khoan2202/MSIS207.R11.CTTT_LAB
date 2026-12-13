// Luật và hằng số dùng chung client + server cho chat.
export const ROOMS = [
  { id: "community-appeal", name: "Community Appeal Hub", topic: "#JusticeForHimassTanVuu — trao đổi và kiểm chứng thông tin" },
  { id: "hen-ho", name: "Hẹn Hò Nhưng Không Yêu", topic: "Phòng chiến thuật của Khiêm & Hương Giang" },
];
export const ROOM_IDS = ROOMS.map((r) => r.id);
export const CHAT_EVENT = "chat-message";
export const channelOf = (roomId) => `room-${roomId}`;
export const MAX_MESSAGE = 500;

// Trả về thông báo lỗi, hoặc null nếu hợp lệ.
export function validateMessage({ roomId, text } = {}) {
  if (!ROOM_IDS.includes(roomId)) return "Phòng không tồn tại.";
  if (typeof text !== "string" || !text.trim()) return "Nội dung không được để trống.";
  if (text.trim().length > MAX_MESSAGE) return `Nội dung tối đa ${MAX_MESSAGE} ký tự.`;
  return null;
}
