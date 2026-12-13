import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import fs from "node:fs";
import { AppProvider, useAppDispatch } from "../src/context/AppProvider.jsx";
import ChatPage from "../src/pages/ChatPage.jsx";

const auth = vi.hoisted(() => ({ user: null }));
vi.mock("../src/context/AuthProvider.jsx", () => ({ useAuth: () => ({ user: auth.user }), authHeader: async () => ({}) }));
vi.mock("../src/hooks/useRealtimeRoom.js", () => ({ useRealtimeRoom: () => {} }));
afterEach(() => vi.unstubAllGlobals());
let dispatch;
const Grab = () => { dispatch = useAppDispatch(); return null; };
const setup = () => render(<AppProvider><Grab /><ChatPage /></AppProvider>);
const msg = (id, text) => ({ _id: id, roomId: "community-appeal", senderName: "A", text, createdAt: "2026-12-13T08:00:00.000Z" });

describe("HW3 — ChatPage", () => {
  it("nút drawer đổi aria-expanded; chọn phòng thì drawer tự đóng và xóa tin phòng cũ", async () => {
    setup();
    act(() => dispatch({ type: "APPEND_MESSAGE", payload: msg("m1", "tin phòng A") }));
    const toggle = screen.getByRole("button", { name: "Phòng" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    await userEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    await userEvent.click(screen.getByRole("button", { name: "Hẹn Hò Nhưng Không Yêu" }));
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(screen.queryByText("tin phòng A")).toBeNull();
  });

  it("gửi tin: lỗi thì giữ chữ, thành công thì xóa ô nhập và chỉ hiện một tin", async () => {
    auth.user = { uid: "a", name: "A" };
    const fetchMock = vi.fn().mockResolvedValueOnce(new Response('{"error":"Token không hợp lệ hoặc đã hết hạn."}', { status: 401 }))
      .mockResolvedValueOnce(new Response(JSON.stringify(msg("m2", "chào")), { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);
    setup();
    const box = screen.getByLabelText("Nội dung tin nhắn");
    await userEvent.type(box, "chào");
    await userEvent.click(screen.getByRole("button", { name: "Gửi" }));
    expect((await screen.findByText(/Token không hợp lệ/)).getAttribute("role")).toBe("alert");
    expect(box.value).toBe("chào");
    await userEvent.click(screen.getByRole("button", { name: "Gửi" }));
    expect(await screen.findByText("chào", { selector: "p" })).toBeTruthy();
    act(() => dispatch({ type: "APPEND_MESSAGE", payload: msg("m2", "chào") }));
    expect(screen.getAllByRole("article")).toHaveLength(1);
    expect(box.value).toBe("");
  });

  it("CSS dùng @container 600px và vùng chạm 44px", () => {
    const css = fs.readFileSync("src/styles/ChatWorkspace.css", "utf8");
    expect(css).toContain("@container chatWorkspace (max-width: 600px)");
    expect(css).toMatch(/\.chat-send-btn \{ min-height: 44px; min-width: 44px; \}/);
    expect(css).not.toContain("@media");
  });
});
