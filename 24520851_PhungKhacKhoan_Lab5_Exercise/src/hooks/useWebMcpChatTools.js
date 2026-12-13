import { useEffect } from "react";
import { registerAgentTool } from "../agent/modelContext.js";
import { MAX_MESSAGE, ROOM_IDS, ROOMS, validateMessage } from "../../shared/chatRules.js";
import { postMessage } from "../lib/messages.js";

// Ex 3.2 — Tool GHI dữ liệu: kiểm tra đầu vào -> xin phép người dùng -> mới gọi mạng.
export function useWebMcpChatTools() {
  useEffect(
    () =>
      registerAgentTool({
        name: "sendSupportMessage",
        description: "Gửi tin nhắn vào phòng chat công khai dưới tên người dùng đang đăng nhập. Luôn cần người dùng xác nhận.",
        inputSchema: {
          type: "object",
          properties: {
            roomId: { type: "string", enum: ROOM_IDS },
            message: { type: "string", minLength: 1, maxLength: MAX_MESSAGE },
          },
          required: ["roomId", "message"],
          additionalProperties: false,
        },
        readOnlyHint: false,
        execute: async ({ roomId, message }, client) => {
          const invalid = validateMessage({ roomId, text: message });
          if (invalid) throw new Error(invalid);
          const confirmed = await client.requestUserInteraction({
            reason: "Trợ lý AI muốn gửi tin nhắn công khai thay bạn",
            details: { Phòng: ROOMS.find((r) => r.id === roomId).name, "Nội dung": message },
          });
          if (!confirmed) throw new Error("Người dùng đã từ chối thao tác.");
          const saved = await postMessage({ roomId, text: message, viaAgent: true });
          return { status: "sent", _id: saved._id, roomId };
        },
      }),
    [],
  );
}
