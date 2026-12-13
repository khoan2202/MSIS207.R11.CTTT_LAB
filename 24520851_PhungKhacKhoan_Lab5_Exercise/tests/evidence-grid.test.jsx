import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import fs from "node:fs";
import { AppProvider } from "../src/context/AppProvider.jsx";
import EvidenceGrid from "../src/components/EvidenceGrid.jsx";
import EvidenceFilters from "../src/components/EvidenceFilters.jsx";
import { filterEvidence, paginate } from "../src/components/evidenceView.js";
import { EVIDENCE } from "../shared/evidence.js";

const setup = (over = {}) => render(
  <AppProvider overrides={{ evidenceList: EVIDENCE, ...over }}><EvidenceFilters /><EvidenceGrid /></AppProvider>,
);

describe("Ex 0.2 — hàm thuần", () => {
  it("chia trang đúng, danh sách rỗng vẫn có 1 trang, trang vượt quá bị kẹp lại", () => {
    expect(paginate(EVIDENCE, 4, 6)).toMatchObject({ totalPages: 4, page: 4 });
    expect(paginate(EVIDENCE, 4, 6).items).toHaveLength(2);
    expect(paginate([], 1, 6)).toEqual({ totalPages: 1, page: 1, items: [] });
    expect(paginate(EVIDENCE.slice(0, 7), 9, 6).page).toBe(2);
  });
  it("lọc kết hợp người chơi và từ khóa không phân biệt hoa thường", () => {
    const r = filterEvidence(EVIDENCE, { filterTag: "Himass", search: "GHÌM TÂM" });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((e) => e.player === "Himass" && e.title.startsWith("Ghìm tâm"))).toBe(true);
  });
});

describe("Ex 0.2 — EvidenceGrid", () => {
  it("6 clip mỗi trang; chuyển trang cuối còn 2 clip", async () => {
    setup();
    expect(screen.getAllByRole("article")).toHaveLength(6);
    await userEvent.click(screen.getByRole("button", { name: "Trang 4" }));
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Trang 4" }).getAttribute("aria-current")).toBe("page");
  });
  it("lọc ở trang 4 thì tự về trang 1", async () => {
    setup({ currentPage: 4 });
    await userEvent.click(within(screen.getByRole("group")).getByRole("button", { name: "TanVuu" }));
    expect(screen.getByRole("status").textContent).toBe("10 clip · trang 1/2");
  });
  it("không có kết quả thì hiện thông báo", async () => {
    setup();
    await userEvent.type(screen.getByLabelText("Tìm theo tiêu đề"), "zzz");
    expect(screen.getByText(/Không có clip nào/)).toBeTruthy();
  });
  it("file nguồn không gọi useEffect hay useState", () => {
    const src = fs.readFileSync("src/components/EvidenceGrid.jsx", "utf8");
    expect(src).not.toMatch(/use(Effect|State)\(/);
  });
});
