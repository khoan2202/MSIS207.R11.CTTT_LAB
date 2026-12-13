import { createContext, useContext, useEffect, useReducer } from "react";
import { appReducer, initialState } from "./appReducer.js";

// Ex 0.1 — Split Context:
// - AppStateContext đổi giá trị mỗi khi state đổi => chỉ component ĐỌC state render lại.
// - AppDispatchContext luôn là cùng một hàm dispatch => component chỉ GỬI action không render lại.
const AppStateContext = createContext(null);
const AppDispatchContext = createContext(null);

const THEME_KEY = "lab5-theme";

function initState(overrides) {
  let theme = initialState.theme;
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") theme = saved;
  } catch {
    // localStorage có thể bị chặn (chế độ riêng tư) => dùng mặc định.
  }
  return { ...initialState, theme, ...overrides };
}

export function AppProvider({ children, overrides }) {
  const [state, dispatch] = useReducer(appReducer, overrides, initState);

  // Side-effect nằm NGOÀI reducer: đồng bộ theme ra DOM, chỉ chạy khi theme đổi.
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    try {
      localStorage.setItem(THEME_KEY, state.theme);
    } catch {
      // Không lưu được thì bỏ qua, giao diện vẫn đúng.
    }
  }, [state.theme]);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>{children}</AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
}

function useRequired(context, name) {
  const value = useContext(context);
  if (value === null) throw new Error(`${name} phải nằm trong <AppProvider>.`);
  return value;
}

export const useAppState = () => useRequired(AppStateContext, "useAppState");
export const useAppDispatch = () => useRequired(AppDispatchContext, "useAppDispatch");
