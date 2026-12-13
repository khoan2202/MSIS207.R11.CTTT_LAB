// Ex 0.1 — Contract: (state, action) => state mới. Thuần: không fetch, không DOM, không Date.now().
// Không đổi gì thì trả đúng object cũ để React bỏ qua lần render.
import { ROOM_IDS } from "../../shared/chatRules.js";

export const PAGE_SIZE = 6;

export const initialState = {
  theme: "dark",
  evidenceList: [],
  filterTag: "", // "" = tất cả người chơi
  search: "",
  currentPage: 1,
  pageSize: PAGE_SIZE,
  activeRoom: ROOM_IDS[0],
  messages: [], // chỉ giữ tin của activeRoom
  connection: "initialized",
  chatError: null,
};

// Gộp tin theo _id rồi sắp theo thời gian: lịch sử và tin live chồng nhau cũng không lặp.
function mergeMessages(current, incoming) {
  const byId = new Map(current.map((m) => [m._id, m]));
  const before = byId.size;
  for (const m of incoming) if (!byId.has(m._id)) byId.set(m._id, m);
  if (byId.size === before) return current;
  return [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a._id.localeCompare(b._id));
}

export function appReducer(state, action) {
  switch (action.type) {
    case "TOGGLE_THEME":
      return { ...state, theme: state.theme === "dark" ? "light" : "dark" };
    case "SET_EVIDENCE":
      return { ...state, evidenceList: action.payload };
    // Đổi điều kiện lọc thì về trang 1 ngay trong CÙNG action (không cần useEffect theo dõi filterTag).
    case "SET_FILTER":
      return state.filterTag === action.payload ? state : { ...state, filterTag: action.payload, currentPage: 1 };
    case "SET_SEARCH":
      return state.search === action.payload ? state : { ...state, search: action.payload, currentPage: 1 };
    case "SET_PAGE":
      return state.currentPage === action.payload ? state : { ...state, currentPage: action.payload };
    case "NEXT_PAGE":
      return { ...state, currentPage: state.currentPage + 1 };
    case "SET_FPS":
      return { ...state, evidenceList: state.evidenceList.map((e) => (e._id === action.payload.id ? { ...e, fps: action.payload.fps } : e)) };
    case "SET_ROOM":
      return state.activeRoom === action.payload ? state : { ...state, activeRoom: action.payload, messages: [], chatError: null };
    case "MERGE_MESSAGES":
      // Phản hồi của phòng cũ tới muộn thì bỏ qua.
      return action.payload.roomId === state.activeRoom ? { ...state, messages: mergeMessages(state.messages, action.payload.messages), chatError: null } : state;
    case "APPEND_MESSAGE": {
      if (action.payload.roomId !== state.activeRoom) return state;
      const messages = mergeMessages(state.messages, [action.payload]);
      return messages === state.messages ? state : { ...state, messages };
    }
    case "SET_CONNECTION":
      return { ...state, connection: action.payload };
    case "CHAT_ERROR":
      return { ...state, chatError: action.payload };
    default:
      throw new Error(`Action không hợp lệ: ${action.type}`);
  }
}
