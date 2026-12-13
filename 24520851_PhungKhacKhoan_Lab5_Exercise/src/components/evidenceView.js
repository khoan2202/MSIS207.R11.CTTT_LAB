// Ex 0.2 — Hàm thuần: danh sách gốc + điều kiện => dữ liệu hiển thị. Không lưu kết quả vào state.
export function filterEvidence(list, { filterTag = "", search = "" }) {
  const q = search.trim().toLocaleLowerCase("vi");
  return list.filter((e) => (!filterTag || e.player === filterTag) && (!q || e.title.toLocaleLowerCase("vi").includes(q)));
}

export function paginate(list, page, pageSize) {
  const totalPages = Math.ceil(list.length / pageSize) || 1;
  // Danh sách co lại (lọc, xóa) mà trang cũ vượt quá => kẹp về trang cuối thay vì hiện trang trống.
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return { totalPages, page: safePage, items: list.slice(start, start + pageSize) };
}
