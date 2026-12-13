// Ex 0.1 — Contract: (state, action) => state mới. Thuần: không fetch, không DOM, không Date.now().
// Không đổi gì thì trả đúng object cũ để React bỏ qua lần render.
export const PAGE_SIZE = 6;

export const initialState = {
  theme: "dark",
  evidenceList: [],
  filterTag: "", // "" = tất cả người chơi
  search: "",
  currentPage: 1,
  pageSize: PAGE_SIZE,
};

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
    default:
      throw new Error(`Action không hợp lệ: ${action.type}`);
  }
}
