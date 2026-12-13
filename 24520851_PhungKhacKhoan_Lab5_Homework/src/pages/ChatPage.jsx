import { useSyncExternalStore } from "react";
import { Menu } from "lucide-react";
import Composer from "../components/Composer.jsx";
import MessageList from "../components/MessageList.jsx";
import { useAppDispatch, useAppState } from "../context/AppProvider.jsx";
import { useAuth } from "../context/AuthProvider.jsx";
import { useRealtimeRoom } from "../hooks/useRealtimeRoom.js";
import { readStats, subscribeStats } from "../lib/socketMonitor.js";
import { ROOMS } from "../../shared/chatRules.js";
import "../styles/ChatWorkspace.css";

const CONNECTION = { connected: "Đã kết nối", unavailable: "Mất kết nối, đang thử lại…", failed: "Trình duyệt không hỗ trợ WebSocket" };

function SocketStats() {
  const s = useSyncExternalStore(subscribeStats, readStats);
  return <p className="socket-stats muted">WebSocket đang mở: <b data-ws="active">{s.active}</b> · đã tạo: <b data-ws="opened">{s.opened}</b> · tin live: <b data-ws="received">{s.received}</b></p>;
}

export default function ChatPage() {
  const { activeRoom, messages, connection, chatError, drawerOpen } = useAppState();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  useRealtimeRoom(activeRoom);
  const room = ROOMS.find((r) => r.id === activeRoom);

  return (
    <section aria-labelledby="chat-title">
      <h1 id="chat-title">HW3 — Multi-Room Real-Time Chat</h1>
      <div className="chat-workspace-container">
        <div className="chat-workspace">
          <nav id="room-drawer" className="chat-drawer" data-open={drawerOpen} aria-label="Danh sách phòng">
            <h2>Phòng chat</h2>
            <ul>
              {ROOMS.map((r) => (
                <li key={r.id}>
                  <button type="button" className={r.id === activeRoom ? "" : "secondary"} aria-current={r.id === activeRoom ? "true" : undefined} onClick={() => dispatch({ type: "SET_ROOM", payload: r.id })}>{r.name}</button>
                </li>
              ))}
            </ul>
          </nav>
          <div className="chat-main">
            <div className="chat-head">
              {/* aria-expanded đặt trên NÚT điều khiển, không đặt trên drawer */}
              <button type="button" className="drawer-toggle secondary" aria-expanded={drawerOpen} aria-controls="room-drawer" onClick={() => dispatch({ type: "TOGGLE_DRAWER" })}><Menu size={18} aria-hidden="true" /> Phòng</button>
              <div><h2>{room.name}</h2><p className="muted">{room.topic}</p></div>
              <SocketStats />
            </div>
            <MessageList messages={messages} myName={user?.name} />
            <div className="chat-foot">
              <Composer key={activeRoom} roomId={activeRoom} disabled={!user} />
              <p role="alert" className="error-text">{chatError}</p>
              <p className="muted">{CONNECTION[connection] ?? "Đang kết nối…"}{!user && " · Đăng nhập để gửi tin."}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
