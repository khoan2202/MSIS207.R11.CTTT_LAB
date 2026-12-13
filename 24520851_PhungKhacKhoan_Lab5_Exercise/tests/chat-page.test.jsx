import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppProvider, useAppDispatch } from "../src/context/AppProvider.jsx";
import ChatPage from "../src/pages/ChatPage.jsx";
import { postMessage } from "../src/lib/messages.js";

const auth = vi.hoisted(() => ({ user: null }));
vi.mock("../src/hooks/useAuthUser.js", () => ({ useAuthUser: () => ({ user: auth.user, error: null, signIn: () => {}, signOut: () => {} }) }));
vi.mock("../src/hooks/useRealtimeRoom.js", () => ({ useRealtimeRoom: () => {} }));
vi.mock("../src/lib/messages.js", () => ({ postMessage: vi.fn() }));

const msg = (id, text, over) => ({ _id: id, roomId: "community-appeal", senderName: "Khoan", text, createdAt: "2026-12-13T08:00:00.000Z", viaAgent: false, ...over });
let dispatch;
const Grab = () => { dispatch = useAppDispatch(); return null; };
const setup = () => render(<AppProvider><Grab /><ChatPage /></AppProvider>);

describe("Sprint 3 — ChatPage", () => {
  it("chưa đăng nhập thì khóa ô gửi", () => {
    auth.user = null;
    setup();
    expect(screen.getByLabelText("Nội dung tin nhắn").disabled).toBe(true);
    expect(screen.getByRole("log").getAttribute("aria-live")).toBe("polite");
  });

  it("gửi tin rồi nhận lại cùng _id từ Pusher: chỉ hiện một lần; nội dung không bị hiểu là HTML", async () => {
    auth.user = { displayName: "Khoan" };
    const saved = msg("m1", "<img src=x onerror=alert(1)>");
    postMessage.mockResolvedValue(saved);
    const { container } = setup();
    await userEvent.type(screen.getByLabelText("Nội dung tin nhắn"), "chào");
    await userEvent.click(screen.getByRole("button", { name: "Gửi" }));
    act(() => dispatch({ type: "APPEND_MESSAGE", payload: saved }));
    expect(screen.getAllByText("<img src=x onerror=alert(1)>")).toHaveLength(1);
    expect(container.querySelector("img")).toBeNull();
  });

  it("tin live tới không làm mất chữ đang gõ; gửi lỗi thì giữ nội dung và báo lỗi", async () => {
    auth.user = { displayName: "Khoan" };
    postMessage.mockRejectedValue(new Error("Lỗi máy chủ."));
    setup();
    const box = screen.getByLabelText("Nội dung tin nhắn");
    await userEvent.type(box, "đang gõ");
    act(() => dispatch({ type: "APPEND_MESSAGE", payload: msg("m2", "tin live", { viaAgent: true }) }));
    expect(box.value).toBe("đang gõ");
    expect(screen.getByText("gửi qua agent")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Gửi" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Lỗi máy chủ.");
    expect(box.value).toBe("đang gõ");
  });
});
