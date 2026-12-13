import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ReelsPage from "../src/pages/ReelsPage.jsx";
import { reelsReducer } from "../src/hooks/useReels.js";
import { EVIDENCE } from "../shared/evidence.js";
import { installFakeObserver } from "./fake-observer.js";

const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
beforeEach(() => installFakeObserver());
afterEach(() => vi.unstubAllGlobals());

describe("Sprint 2 — ReelsPage", () => {
  it("tải clip, bấm ủng hộ thì hiện số đếm server trả về", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url, opt) => (opt.method === "PATCH" ? json({ ...EVIDENCE[0], endorsements: 42 }) : json(EVIDENCE.slice(0, 2)))));
    render(<ReelsPage />);
    await userEvent.click(await screen.findByRole("button", { name: `Ủng hộ clip ${EVIDENCE[0].title}` }));
    expect((await screen.findAllByLabelText("Số lượt ủng hộ"))[0].textContent).toBe("42");
  });

  it("API lỗi thì báo lỗi, rời trang thì hủy request", async () => {
    let signal;
    vi.stubGlobal("fetch", vi.fn(async (_url, opt) => { signal = opt.signal; return json({ error: "Lỗi máy chủ." }, 500); }));
    const { unmount } = render(<ReelsPage />);
    expect((await screen.findByText(/Lỗi: Lỗi máy chủ/)).getAttribute("role")).toBe("alert");
    unmount();
    expect(signal.aborted).toBe(true);
  });

  it("phản hồi tới lệch thứ tự không làm số đếm tụt lại", () => {
    const s = { status: "ready", error: null, reels: [{ _id: "a", endorsements: 5 }] };
    expect(reelsReducer(s, { type: "ENDORSED", payload: { _id: "a", endorsements: 4 } }).reels[0].endorsements).toBe(5);
  });
});
