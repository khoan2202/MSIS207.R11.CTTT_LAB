import { memo, useState } from "react";
import { SendHorizontal } from "lucide-react";
import { useAppDispatch } from "../context/AppProvider.jsx";
import { MAX_MESSAGE } from "../../shared/chatRules.js";
import { postMessage } from "../lib/messages.js";
import styles from "../pages/ChatPage.module.css";

// Không đọc AppState và được bọc memo => tin live tới liên tục cũng không làm ô nhập render lại.
export default memo(function Composer({ roomId, disabled }) {
  const dispatch = useAppDispatch();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!text.trim() || sending) return;
    setSending(true);
    try {
      // Phản hồi HTTP và tin từ Pusher có cùng _id nên reducer chỉ giữ một.
      dispatch({ type: "APPEND_MESSAGE", payload: await postMessage({ roomId, text }) });
      dispatch({ type: "CHAT_ERROR", payload: null });
      setText("");
    } catch (err) {
      dispatch({ type: "CHAT_ERROR", payload: err.message });
    } finally {
      setSending(false);
    }
  }

  return (
    <form className={styles.composer} onSubmit={submit}>
      <label htmlFor="chat-text">Nội dung tin nhắn</label>
      <textarea id="chat-text" rows={2} maxLength={MAX_MESSAGE} value={text} disabled={disabled} onChange={(e) => setText(e.target.value)} />
      <button type="submit" disabled={disabled || sending}><SendHorizontal aria-hidden="true" size={18} /> {sending ? "Đang gửi…" : "Gửi"}</button>
    </form>
  );
});
