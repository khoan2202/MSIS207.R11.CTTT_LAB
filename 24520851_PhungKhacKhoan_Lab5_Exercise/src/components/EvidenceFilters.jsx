import { useAppDispatch, useAppState } from "../context/AppProvider.jsx";
import { PLAYERS } from "../../shared/evidence.js";

export default function EvidenceFilters() {
  const { filterTag, search } = useAppState();
  const dispatch = useAppDispatch();
  return (
    <div className="filters">
      <div role="group" aria-label="Lọc theo người chơi" className="chips">
        {["", ...PLAYERS].map((p) => (
          <button key={p || "all"} type="button" className={p === filterTag ? "" : "secondary"} aria-pressed={p === filterTag} onClick={() => dispatch({ type: "SET_FILTER", payload: p })}>
            {p || "Tất cả"}
          </button>
        ))}
      </div>
      <label className="search-field">
        Tìm theo tiêu đề
        <input type="search" value={search} onChange={(e) => dispatch({ type: "SET_SEARCH", payload: e.target.value })} />
      </label>
    </div>
  );
}
