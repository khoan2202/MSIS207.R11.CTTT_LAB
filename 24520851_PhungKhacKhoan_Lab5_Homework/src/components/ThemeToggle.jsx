import { Moon, Sun } from "lucide-react";
import { useAppDispatch } from "../context/AppProvider.jsx";

// Chỉ lấy dispatch, KHÔNG đọc state.theme => đổi trang/lọc/tin nhắn mới không làm nút này render lại.
// Icon mặt trời/mặt trăng ẩn hiện bằng CSS theo [data-theme] trên <html>.
export default function ThemeToggle() {
  const dispatch = useAppDispatch();
  return (
    <button type="button" className="icon-button secondary" aria-label="Đổi giao diện sáng/tối" onClick={() => dispatch({ type: "TOGGLE_THEME" })}>
      <Sun className="icon-sun" aria-hidden="true" />
      <Moon className="icon-moon" aria-hidden="true" />
    </button>
  );
}
