import { useMemo } from "react";
import { useAppDispatch, useAppState } from "../context/AppProvider.jsx";
import { filterEvidence, paginate } from "./evidenceView.js";
import EvidenceCard from "./EvidenceCard.jsx";

// Ex 0.2 — Không có useEffect/useState nào: mọi thứ hiển thị đều suy ra từ state lúc render.
export default function EvidenceGrid() {
  const { evidenceList, filterTag, search, currentPage, pageSize } = useAppState();
  const dispatch = useAppDispatch();

  const filtered = useMemo(() => filterEvidence(evidenceList, { filterTag, search }), [evidenceList, filterTag, search]);
  const { items, page, totalPages } = paginate(filtered, currentPage, pageSize);
  const goTo = (p) => dispatch({ type: "SET_PAGE", payload: p });

  return (
    <div className="evidence-container">
      <p role="status" className="muted">{filtered.length} clip · trang {page}/{totalPages}</p>
      {items.length === 0 ? (
        <p className="card">Không có clip nào khớp điều kiện lọc.</p>
      ) : (
        <div className="grid-layout">
          {items.map((clip) => <EvidenceCard key={clip._id} clip={clip} />)}
        </div>
      )}
      <nav className="pagination" aria-label="Phân trang bằng chứng">
        <button type="button" className="secondary" disabled={page === 1} onClick={() => goTo(page - 1)}>Trước</button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
          <button key={p} type="button" className={p === page ? "" : "secondary"} aria-label={`Trang ${p}`} aria-current={p === page ? "page" : undefined} onClick={() => goTo(p)}>{p}</button>
        ))}
        <button type="button" className="secondary" disabled={page === totalPages} onClick={() => goTo(page + 1)}>Sau</button>
      </nav>
    </div>
  );
}
