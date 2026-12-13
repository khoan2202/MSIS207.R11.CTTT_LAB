import { useSyncExternalStore } from "react";
import { LogIn, LogOut } from "lucide-react";
import AgentPanel from "../components/AgentPanel.jsx";
import Composer from "../components/Composer.jsx";
import ConsentDialog from "../components/ConsentDialog.jsx";
import MessageList from "../components/MessageList.jsx";
import { useAppDispatch, useAppState } from "../context/AppProvider.jsx";
import { useAuthUser } from "../hooks/useAuthUser.js";
import { useEvidenceMcp } from "../hooks/useEvidenceMcp.js";
import { useRealtimeRoom } from "../hooks/useRealtimeRoom.js";
import { useWebMcpChatTools } from "../hooks/useWebMcpChatTools.js";
import { readStats, subscribeStats } from "../lib/socketMonitor.js";
import { ROOMS } from "../../shared/chatRules.js";
import styles from "./ChatPage.module.css";

const CONNECTION = { connected: "Đã kết nối", connecting: "Đang kết nối…", unavailable: "Mất kết nối, đang thử lại…", disconnected: "Đã ngắt" };

function SocketStats() {
  const s = useSyncExternalStore(subscribeStats, readStats);
  return <span className={styles.status}>WebSocket đang mở: <b data-ws="active">{s.active}</b> · đã tạo: <b data-ws="opened">{s.opened}</b> · tin live: <b data-ws="received">{s.received}</b></span>;
}

export default function ChatPage() {
  const { activeRoom, messages, connection, chatError, evidenceList } = useAppState();
  const dispatch = useAppDispatch();
  const { user, error: authError, signIn, signOut } = useAuthUser();
  useRealtimeRoom(activeRoom);
  useEvidenceMcp(evidenceList);
  useWebMcpChatTools();
  const room = ROOMS.find((r) => r.id === activeRoom);

  return (
    <section aria-labelledby="chat-title">
      <h1 id="chat-title">Sprint 3 — Real-Time Agentic Chat</h1>
      <div className={styles.layout}>
        <div className="card">
          <div className={styles.bar}>
            <span>{CONNECTION[connection] ?? "Đang kết nối…"}</span>
            <SocketStats />
          </div>
          <div className={styles.rooms} role="group" aria-label="Chọn phòng">
            {ROOMS.map((r) => (
              <button key={r.id} type="button" className={r.id === activeRoom ? "" : "secondary"} aria-pressed={r.id === activeRoom} onClick={() => dispatch({ type: "SET_ROOM", payload: r.id })}>{r.name}</button>
            ))}
          </div>
          <h2 className="muted">{room.topic}</h2>
          <MessageList messages={messages} />
          <p role="alert" className="error-text">{chatError ?? authError}</p>
          <div className={styles.bar}>
            <span>{user ? `Đang dùng: ${user.displayName ?? user.email}` : "Đăng nhập để gửi tin."}</span>
            {user
              ? <button type="button" className="secondary" onClick={signOut}><LogOut size={18} aria-hidden="true" /> Đăng xuất</button>
              : <button type="button" onClick={signIn}><LogIn size={18} aria-hidden="true" /> Đăng nhập Google</button>}
          </div>
          <Composer key={activeRoom} roomId={activeRoom} disabled={!user} />
        </div>
        <AgentPanel />
      </div>
      <ConsentDialog />
    </section>
  );
}
