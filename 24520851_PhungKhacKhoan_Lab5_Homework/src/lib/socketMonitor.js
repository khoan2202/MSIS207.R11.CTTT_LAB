// Đếm socket để chứng minh "đúng 1 WebSocket" ngay trên giao diện (đối chiếu với DevTools → Network → WS).
let stats = { opened: 0, active: 0, received: 0 };
const listeners = new Set();
const set = (next) => { stats = next; listeners.forEach((fn) => fn()); };

export const subscribeStats = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const readStats = () => stats;
export const onSocketOpen = () => set({ ...stats, opened: stats.opened + 1, active: stats.active + 1 });
export const onSocketClose = () => set({ ...stats, active: stats.active - 1 });
export const onLiveMessage = () => set({ ...stats, received: stats.received + 1 });
