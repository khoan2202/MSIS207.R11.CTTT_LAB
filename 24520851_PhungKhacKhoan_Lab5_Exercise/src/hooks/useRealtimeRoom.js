import { useEffect } from "react";
import { CHAT_EVENT, channelOf } from "../../shared/chatRules.js";
import { useAppDispatch } from "../context/AppProvider.jsx";
import { fetchJson } from "../lib/api.js";
import { createPusherClient } from "../lib/pusher.js";
import { onLiveMessage, onSocketClose, onSocketOpen } from "../lib/socketMonitor.js";

// Ex 2.1 — Một phòng = một WebSocket. Deps chỉ [roomId, dispatch]: dispatch không bao giờ đổi,
// tin nhắn mới đi qua reducer nên effect không chạy lại và socket không bị mở lại.
export function useRealtimeRoom(roomId) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const controller = new AbortController();
    const loadHistory = () =>
      fetchJson(`/api/v2/rooms/${roomId}/messages`, { signal: controller.signal })
        .then((messages) => dispatch({ type: "MERGE_MESSAGES", payload: { roomId, messages } }))
        .catch((err) => { if (!controller.signal.aborted) dispatch({ type: "CHAT_ERROR", payload: err.message }); });

    const client = createPusherClient();
    onSocketOpen();
    client.connection.bind("state_change", ({ current }) => dispatch({ type: "SET_CONNECTION", payload: current }));
    const channel = client.subscribe(channelOf(roomId));
    channel.bind(CHAT_EVENT, (message) => {
      onLiveMessage();
      dispatch({ type: "APPEND_MESSAGE", payload: message });
    });
    // Tải lại mỗi lần đăng ký thành công (kể cả sau khi mất mạng) để bù tin bị lỡ; reducer khử trùng theo _id.
    channel.bind("pusher:subscription_succeeded", loadHistory);
    loadHistory();

    return () => {
      controller.abort();
      client.connection.unbind_all();
      channel.unbind_all();
      client.unsubscribe(channelOf(roomId));
      client.disconnect();
      onSocketClose();
    };
  }, [roomId, dispatch]);
}
