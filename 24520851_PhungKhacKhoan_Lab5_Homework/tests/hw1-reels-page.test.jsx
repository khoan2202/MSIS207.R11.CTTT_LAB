import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppProvider } from "../src/context/AppProvider.jsx";
import ReelsPage from "../src/pages/ReelsPage.jsx";
import { REELS } from "../shared/evidence.js";
import { installFakeObserver } from "./fake-observer.js";

const auth = vi.hoisted(() => ({ user: null }));
vi.mock("../src/context/AuthProvider.jsx", () => ({ useAuth: () => ({ user: auth.user }), authHeader: async () => ({ Authorization: "Bearer t" }) }));

const json = (body, status = 200) => new Response(JSON.stringify(body), { status });
let patch;
let signals;
beforeEach(() => {
  installFakeObserver();
  patch = vi.fn(() => json({ ...REELS[0], endorsements: 8 }));
  signals = [];
  vi.stubGlobal("fetch", vi.fn(async (url, opt) => {
    if (opt.signal) signals.push(opt.signal);
    if (opt.method === "PATCH") return patch();
    return url.endsWith("/me/signatures") ? json([]) : json(REELS);
  }));
});
afterEach(() => vi.unstubAllGlobals());
const setup = () => render(<AppProvider><ReelsPage /></AppProvider>);

describe("HW1 — ReelsPage", () => {
  it("lọc người chơi + vòng đấu không gọi lại API; rời trang thì hủy request", async () => {
    auth.user = null;
    const { unmount } = setup();
    expect(await screen.findAllByRole("article")).toHaveLength(12);
    const calls = fetch.mock.calls.length;
    await userEvent.click(screen.getByRole("button", { name: "Himass" }));
    await userEvent.selectOptions(screen.getByLabelText("Vòng đấu"), "Chung kết");
    const cards = screen.getAllByRole("article");
    expect(cards).toHaveLength(2);
    expect(cards.every((c) => /Himass · Chung kết/.test(c.textContent))).toBe(true);
    expect(fetch.mock.calls.length).toBe(calls);
    unmount();
    expect(signals.every((s) => s.aborted)).toBe(true);
  });

  it("chưa đăng nhập thì nhắc đăng nhập, không gọi PATCH", async () => {
    auth.user = null;
    setup();
    await userEvent.click((await screen.findAllByRole("button", { name: /Ký ủng hộ/ }))[0]);
    expect(screen.getByRole("status").textContent).toMatch(/đăng nhập/);
    expect(patch).not.toHaveBeenCalled();
  });

  it("ký thành công: nút chuyển trạng thái, bấm lần nữa không gọi API", async () => {
    auth.user = { uid: "a", name: "A" };
    setup();
    const card = (await screen.findAllByRole("article"))[0];
    const btn = within(card).getByRole("button", { name: /Ký ủng hộ/ });
    await userEvent.click(btn);
    await waitFor(() => expect(btn.getAttribute("aria-pressed")).toBe("true"));
    expect(card.querySelector(".endorse-count").textContent).toBe("Số chữ ký: 8");
    await userEvent.click(btn);
    expect(patch).toHaveBeenCalledTimes(1);
  });

  it("server trả 409: báo đã ký, số đếm giữ nguyên", async () => {
    auth.user = { uid: "a", name: "A" };
    patch.mockImplementation(() => json({ error: "Bạn đã ký ủng hộ clip này rồi." }, 409));
    setup();
    const card = (await screen.findAllByRole("article"))[0];
    await userEvent.click(within(card).getByRole("button", { name: /Ký ủng hộ/ }));
    expect(await screen.findByText("Bạn đã ký ủng hộ clip này rồi.")).toBeTruthy();
    expect(card.querySelector(".endorse-count").textContent).toBe("Số chữ ký: 0");
  });
});
