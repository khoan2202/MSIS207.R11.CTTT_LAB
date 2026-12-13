import { memo, useState } from "react";
import { SendHorizontal } from "lucide-react";
import { useAppDispatch } from "../context/AppProvider.jsx";
import { authHeader } from "../context/AuthProvider.jsx";
import { fetchJson } from "../lib/api.js";
import { MAX_MESSAGE } from "../../shared/chatRules.js";

// memo + không đọc AppState => tin live tới không làm ô nhập render lại.
export default memo(function Composer({ roomId, disabled }) {
  const dispatch = useAppDispatch();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      const saved = await fetchJson(`/api/v2/rooms/${roomId}/messages`, { method: "POST", headers: await authHeader(), body: { text: text.trim() } });
      dispatch({ type: "APPEND_MESSAGE", payload: saved }); // Pusher gửi lại cùng _id, reducer khử trùng
      dispatch({ type: "CHAT_ERROR", payload: null });
      setText("");
    } catch (err) {
      dispatch({ type: "CHAT_ERROR", payload: err.message }); // giữ nguyên chữ đã gõ để gửi lại
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="chat-form" onSubmit={submit}>
      <label htmlFor="chat-text">Nội dung tin nhắn</label>
      <textarea id="chat-text" rows={2} maxLength={MAX_MESSAGE} value={text} disabled={disabled} onChange={(e) => setText(e.target.value)} />
      <button type="submit" className="chat-send-btn" disabled={disabled || sending}><SendHorizontal size={18} aria-hidden="true" /> Gửi</button>
    </form>
  );
});
