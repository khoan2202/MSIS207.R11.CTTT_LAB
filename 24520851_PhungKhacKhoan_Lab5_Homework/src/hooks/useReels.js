import { useCallback, useEffect } from "react";
import { useAppDispatch } from "../context/AppProvider.jsx";
import { authHeader, useAuth } from "../context/AuthProvider.jsx";
import { fetchJson } from "../lib/api.js";

// Tải danh sách clip một lần; lọc làm ở client nên không gọi lại API khi đổi bộ lọc.
export function useLoadReels() {
  const dispatch = useAppDispatch();
  useEffect(() => {
    const controller = new AbortController();
    fetchJson("/api/v2/reels", { signal: controller.signal })
      .then((reels) => dispatch({ type: "REELS_LOADED", payload: reels }))
      .catch((err) => { if (!controller.signal.aborted) dispatch({ type: "REELS_FAILED", payload: err.message }); });
    return () => controller.abort();
  }, [dispatch]);
}

// Clip nào tài khoản này đã ký (giữ đúng trạng thái nút sau khi F5).
export function useLoadSignatures() {
  const dispatch = useAppDispatch();
  const uid = useAuth().user?.uid;
  useEffect(() => {
    const controller = new AbortController();
    const load = async () => {
      if (!uid) return [];
      return fetchJson("/api/v2/me/signatures", { headers: await authHeader(), signal: controller.signal });
    };
    load()
      .then((ids) => { if (!controller.signal.aborted) dispatch({ type: "SET_SIGNED", payload: ids }); })
      .catch(() => {}); // không tải được thì server vẫn chặn ký trùng bằng 409
    return () => controller.abort();
  }, [uid, dispatch]);
}

// Trả về thông báo cho người dùng.
export function useEndorse() {
  const dispatch = useAppDispatch();
  return useCallback(async (reel) => {
    try {
      const updated = await fetchJson(`/api/v2/reels/${reel._id}/endorse`, { method: "PATCH", headers: await authHeader() });
      dispatch({ type: "ENDORSED", payload: updated });
      return "Đã ghi nhận chữ ký của bạn.";
    } catch (err) {
      // 409: đã ký từ thiết bị khác => cập nhật nút, giữ nguyên số đếm.
      if (err.status === 409) dispatch({ type: "ENDORSED", payload: reel });
      return err.message;
    }
  }, [dispatch]);
}
