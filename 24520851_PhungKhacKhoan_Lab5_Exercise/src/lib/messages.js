import { validateMessage } from "../../shared/chatRules.js";
import { fetchJson } from "./api.js";
import { auth } from "./firebase.js";

// Dùng chung cho người dùng (ô soạn tin) và agent (tool sendSupportMessage).
export async function postMessage({ roomId, text, viaAgent = false }) {
  const invalid = validateMessage({ roomId, text });
  if (invalid) throw new Error(invalid);
  if (!auth.currentUser) throw new Error("Cần đăng nhập để gửi tin.");
  const token = await auth.currentUser.getIdToken();
  return fetchJson(`/api/v2/rooms/${roomId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: { text: text.trim(), viaAgent },
  });
}
