import { useEffect, useRef } from "react";
import { Bot } from "lucide-react";
import styles from "../pages/ChatPage.module.css";

export default function MessageList({ messages }) {
  const ref = useRef(null);
  const lastId = messages.at(-1)?._id;
  useEffect(() => { ref.current.scrollTop = ref.current.scrollHeight; }, [lastId]);

  return (
    // role="log" + aria-live="polite": trình đọc màn hình đọc tin mới mà không cắt ngang.
    <div ref={ref} className={styles.log} role="log" aria-live="polite" aria-label="Tin nhắn" tabIndex={0}>
      {messages.length === 0 && <p className="muted">Chưa có tin nhắn nào.</p>}
      {messages.map((m) => (
        <article key={m._id} className={styles.bubble}>
          <header>
            <strong>{m.senderName}</strong>
            {m.viaAgent && <span className={styles.agent}><Bot size={16} aria-hidden="true" /> gửi qua agent</span>}
            <time className="muted" dateTime={m.createdAt}>{new Date(m.createdAt).toLocaleTimeString("vi-VN")}</time>
          </header>
          <p>{m.text}</p>
        </article>
      ))}
    </div>
  );
}
