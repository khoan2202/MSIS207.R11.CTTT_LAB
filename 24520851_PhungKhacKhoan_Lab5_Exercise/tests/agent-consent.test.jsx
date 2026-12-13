import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ConsentDialog from "../src/components/ConsentDialog.jsx";
import { useWebMcpChatTools } from "../src/hooks/useWebMcpChatTools.js";
import { callAgentTool } from "../src/agent/modelContext.js";
import { postMessage } from "../src/lib/messages.js";

vi.mock("../src/lib/messages.js", () => ({ postMessage: vi.fn(async () => ({ _id: "m1" })) }));
function Tools() { useWebMcpChatTools(); return null; }
const input = { roomId: "community-appeal", message: "<b>Xin xem lại</b> clip #1" };
const start = async () => {
  let p;
  await act(async () => { p = callAgentTool("sendSupportMessage", input).catch((e) => e); });
  return p && { p };
};
beforeEach(() => postMessage.mockClear());

describe("Ex 3.2 — Human-in-the-loop", () => {
  it("chưa bấm đồng ý thì chưa gọi mạng; hiện nguyên văn nội dung dạng chữ; đồng ý thì gửi", async () => {
    render(<><Tools /><ConsentDialog /></>);
    const { p } = await start();
    expect(postMessage).not.toHaveBeenCalled();
    expect(screen.getByText("<b>Xin xem lại</b> clip #1")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Đồng ý" }));
    expect(await p).toMatchObject({ status: "sent", _id: "m1" });
    expect(postMessage).toHaveBeenCalledWith({ roomId: input.roomId, text: input.message, viaAgent: true });
  });

  it("từ chối hoặc nhấn Escape thì không gửi", async () => {
    render(<><Tools /><ConsentDialog /></>);
    const first = await start();
    await userEvent.click(screen.getByRole("button", { name: "Từ chối" }));
    expect((await first.p).message).toMatch(/từ chối/);
    const second = await start();
    act(() => { screen.getByRole("dialog").dispatchEvent(new Event("cancel", { cancelable: true })); });
    expect((await second.p).message).toMatch(/từ chối/);
    expect(postMessage).not.toHaveBeenCalled();
  });

  it("không có hộp thoại nào trên trang thì mặc định từ chối", async () => {
    render(<Tools />);
    expect((await (await start()).p).message).toMatch(/từ chối/);
    expect(postMessage).not.toHaveBeenCalled();
  });

  it("tham số sai bị chặn trước cả khi hỏi người dùng", async () => {
    render(<><Tools /><ConsentDialog /></>);
    await expect(callAgentTool("sendSupportMessage", { roomId: "ghost", message: "x" })).rejects.toThrow(/Phòng/);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
