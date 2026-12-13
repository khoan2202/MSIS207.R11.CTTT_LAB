import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import fs from "node:fs";
import CopilotPage from "../src/pages/CopilotPage.jsx";
import { CASE_TIMELINE, REELS } from "../shared/evidence.js";
import { compareTimeline, summarizeTelemetry } from "../shared/telemetry.js";

const auth = vi.hoisted(() => ({ user: { uid: "a", name: "A" } }));
vi.mock("../src/context/AuthProvider.jsx", () => ({ useAuth: () => ({ user: auth.user }), authHeader: async () => ({}) }));

beforeEach(() => {
  vi.stubGlobal("fetch", vi.fn(async (url, opt) => {
    const reel = REELS.find((r) => url.includes(r._id));
    const body = url.endsWith("/telemetry") ? summarizeTelemetry(reel)
      : url.endsWith("/timeline") ? compareTimeline(reel, CASE_TIMELINE)
      : opt.method === "POST" ? { _id: "d1", flags: [], viaAgent: false, ...JSON.parse(opt.body) } : [];
    return new Response(JSON.stringify(body));
  }));
});
afterEach(() => vi.unstubAllGlobals());

describe("HW2 — CopilotPage", () => {
  it("đổi clip thì hiện đúng telemetry của clip mới", async () => {
    render(<CopilotPage />);
    expect(await screen.findByText("DESYNC")).toBeTruthy();
    await userEvent.selectOptions(screen.getByLabelText("Chọn clip"), REELS[0]._id);
    expect(await screen.findByText("NOMINAL")).toBeTruthy();
  });
  it("người dùng tự soạn: quá ngắn bị báo lỗi, hợp lệ thì hiện trong danh sách", async () => {
    render(<CopilotPage />);
    const box = screen.getByLabelText(/Nội dung/);
    await userEvent.type(box, "ngắn");
    await userEvent.click(screen.getByRole("button", { name: "Lưu nháp" }));
    expect(await screen.findByText(/tối thiểu 20/)).toBeTruthy();
    await userEvent.type(box, " nhưng giờ thì đã đủ dài");
    await userEvent.click(screen.getByRole("button", { name: "Lưu nháp" }));
    expect(await screen.findByText("Nháp của bạn (1)")).toBeTruthy();
  });
  it("llms.txt liệt kê đủ 3 tool và có link; robots.txt chặn /api/", () => {
    const llms = fs.readFileSync("public/llms.txt", "utf8");
    for (const t of ["queryEvidenceTelemetry", "compareBanTimeline", "draftCommunityAppeal", "](/copilot)"]) expect(llms).toContain(t);
    expect(fs.readFileSync("public/robots.txt", "utf8")).toContain("Disallow: /api/");
  });
});
