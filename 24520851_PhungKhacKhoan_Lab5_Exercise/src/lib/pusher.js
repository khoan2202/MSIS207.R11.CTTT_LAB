import Pusher from "pusher-js";

// Khóa lấy từ biến môi trường. VITE_PUSHER_KEY là khóa công khai; PUSHER_SECRET chỉ có ở server.
export function createPusherClient(env = import.meta.env) {
  const local = env.VITE_PUSHER_LOCAL_PORT;
  return new Pusher(env.VITE_PUSHER_KEY, {
    cluster: env.VITE_PUSHER_CLUSTER,
    // Chạy với máy chủ Pusher giả lập (npm run pusher:local) khi chưa có tài khoản.
    ...(local && { wsHost: "127.0.0.1", wsPort: Number(local), forceTLS: false, enabledTransports: ["ws"] }),
  });
}
