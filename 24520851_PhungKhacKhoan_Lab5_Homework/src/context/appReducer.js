import { ROOM_IDS } from "../../shared/chatRules.js";

export const initialState = {
  theme: "dark",
  // HW1
  reels: [],
  reelsStatus: "loading", // loading | ready | error
  reelsError: null,
  player: "", // "" = tất cả
  stage: "",
  zone: "SEA",
  signed: {}, // { [reelId]: true }
  // HW3
  activeRoom: ROOM_IDS[0],
  messages: [],
  connection: "initialized",
  chatError: null,
  drawerOpen: false,
};

function mergeMessages(current, incoming) {
  const byId = new Map(current.map((m) => [m._id, m]));
  const before = byId.size;
  for (const m of incoming) if (!byId.has(m._id)) byId.set(m._id, m);
  if (byId.size === before) return current;
  return [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a._id.localeCompare(b._id));
}

// Thuần: không fetch, không DOM, không Date.now().
export function appReducer(state, action) {
  const { type, payload } = action;
  switch (type) {
    case "TOGGLE_THEME":
      return { ...state, theme: state.theme === "dark" ? "light" : "dark" };
    case "REELS_LOADED":
      return { ...state, reels: payload, reelsStatus: "ready", reelsError: null };
    case "REELS_FAILED":
      return { ...state, reelsStatus: "error", reelsError: payload };
    case "SET_FILTER": // payload: { player } | { stage } | { zone }
      return { ...state, ...payload };
    case "SET_SIGNED":
      return { ...state, signed: Object.fromEntries(payload.map((id) => [id, true])) };
    case "ENDORSED": // phản hồi tới lệch thứ tự thì chỉ nhận số lớn hơn
      return {
        ...state,
        signed: { ...state.signed, [payload._id]: true },
        reels: state.reels.map((r) => (r._id === payload._id ? { ...r, endorsements: Math.max(r.endorsements, payload.endorsements) } : r)),
      };
    case "SET_ROOM":
      return state.activeRoom === payload
        ? { ...state, drawerOpen: false }
        : { ...state, activeRoom: payload, messages: [], chatError: null, drawerOpen: false };
    case "TOGGLE_DRAWER":
      return { ...state, drawerOpen: !state.drawerOpen };
    case "MERGE_MESSAGES":
      return payload.roomId === state.activeRoom ? { ...state, messages: mergeMessages(state.messages, payload.messages), chatError: null } : state;
    case "APPEND_MESSAGE": {
      if (payload.roomId !== state.activeRoom) return state;
      const messages = mergeMessages(state.messages, [payload]);
      return messages === state.messages ? state : { ...state, messages };
    }
    case "SET_CONNECTION":
      return { ...state, connection: payload };
    case "CHAT_ERROR":
      return { ...state, chatError: payload };
    default:
      throw new Error(`Action không hợp lệ: ${type}`);
  }
}
