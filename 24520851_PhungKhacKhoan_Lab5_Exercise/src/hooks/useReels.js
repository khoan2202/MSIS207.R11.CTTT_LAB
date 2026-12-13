import { useCallback, useEffect, useReducer } from "react";
import { fetchJson } from "../lib/api.js";

const initial = { status: "loading", reels: [], error: null };

export function reelsReducer(state, action) {
  switch (action.type) {
    case "LOADED":
      return { status: "ready", reels: action.payload, error: null };
    case "FAILED":
      return { ...state, status: state.reels.length ? state.status : "error", error: action.payload };
    // Lấy số đếm do server trả về (không tự +1). Phản hồi có thể tới lệch thứ tự => chỉ nhận số lớn hơn.
    case "ENDORSED":
      return {
        ...state,
        error: null,
        reels: state.reels.map((r) => (r._id === action.payload._id ? { ...r, endorsements: Math.max(r.endorsements, action.payload.endorsements) } : r)),
      };
    default:
      throw new Error(`Action không hợp lệ: ${action.type}`);
  }
}

export function useReels() {
  const [state, dispatch] = useReducer(reelsReducer, initial);

  useEffect(() => {
    const controller = new AbortController();
    fetchJson("/api/v2/reels", { signal: controller.signal })
      .then((reels) => dispatch({ type: "LOADED", payload: reels }))
      .catch((err) => { if (!controller.signal.aborted) dispatch({ type: "FAILED", payload: err.message }); });
    return () => controller.abort();
  }, []);

  const endorse = useCallback(async (id) => {
    try {
      dispatch({ type: "ENDORSED", payload: await fetchJson(`/api/v2/reels/${id}/endorse`, { method: "PATCH" }) });
    } catch (err) {
      dispatch({ type: "FAILED", payload: err.message });
    }
  }, []);

  return { ...state, endorse };
}
