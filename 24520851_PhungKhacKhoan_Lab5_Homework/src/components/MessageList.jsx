import { useEffect, useRef } from "react";

export default function MessageList({ messages, myName }) {
  const ref = useRef(null);
  const lastId = messages.at(-1)?._id;
  useEffect(() => { ref.current.scrollTop = ref.current.scrollHeight; }, [lastId]);
  return (
    <div ref={ref} className="chat-log" role="log" aria-live="polite" aria-label="Tin nhắn" tabIndex={0}>
      {messages.length === 0 && <p className="muted">Chưa có tin nhắn nào.</p>}
      {messages.map((m) => (
        <article key={m._id} className={`chat-bubble ${myName && m.senderName === myName ? "mine" : ""}`}>
          <strong>{m.senderName}</strong>
          <time dateTime={m.createdAt}>{new Date(m.createdAt).toLocaleTimeString("vi-VN")}</time>
          <p>{m.text}</p>
        </article>
      ))}
    </div>
  );
}
