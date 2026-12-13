import { act, render, waitFor } from "@testing-library/react";
import { AppProvider, useAppDispatch, useAppState } from "../src/context/AppProvider.jsx";
import { useRealtimeRoom } from "../src/hooks/useRealtimeRoom.js";

const { clients } = vi.hoisted(() => ({ clients: [] }));
vi.mock("pusher-js", () => ({
  default: class FakePusher {
    constructor(key, options) {
      Object.assign(this, { key, options, calls: [], handlers: {} });
      this.connection = { bind: () => {}, unbind_all: () => {} };
      clients.push(this);
    }
    subscribe(name) {
      this.channel = name;
      return { bind: (event, fn) => { this.handlers[event] = fn; }, unbind_all: () => this.calls.push("unbind_all") };
    }
    unsubscribe(name) { this.calls.push(`unsubscribe:${name}`); }
    disconnect() { this.calls.push("disconnect"); }
  },
}));

let state;
let dispatch;
function Room() {
  state = useAppState();
  dispatch = useAppDispatch();
  useRealtimeRoom(state.activeRoom);
  return null;
}
const msg = (i, roomId = "community-appeal") => ({ _id: `m${i}`, roomId, text: `tin ${i}`, senderName: "A", createdAt: new Date(1e12 + i).toISOString() });

beforeEach(() => {
  clients.length = 0;
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify([msg(0)]))));
});
afterEach(() => vi.unstubAllGlobals());

describe("Ex 2.1 — useRealtimeRoom", () => {
  it("50 tin nhắn tới liên tục: vẫn đúng 1 client, không teardown, không lặp tin", async () => {
    render(<AppProvider><Room /></AppProvider>);
    await waitFor(() => expect(state.messages).toHaveLength(1));
    for (let i = 1; i <= 50; i += 1) act(() => clients[0].handlers["chat-message"](msg(i)));
    act(() => clients[0].handlers["chat-message"](msg(50))); // gửi lặp
    expect(state.messages).toHaveLength(51);
    expect(clients).toHaveLength(1);
    expect(clients[0].calls).toEqual([]);
  });

  it("đổi phòng: gỡ đủ 3 bước rồi mới mở phòng mới; tin phòng cũ bị bỏ qua", async () => {
    render(<AppProvider><Room /></AppProvider>);
    await waitFor(() => expect(state.messages).toHaveLength(1));
    act(() => dispatch({ type: "SET_ROOM", payload: "hen-ho" }));
    expect(clients[0].calls).toEqual(["unbind_all", "unsubscribe:room-community-appeal", "disconnect"]);
    expect(clients[1].channel).toBe("room-hen-ho");
    act(() => dispatch({ type: "APPEND_MESSAGE", payload: msg(9) }));
    expect(state.messages.some((m) => m._id === "m9")).toBe(false);
  });

  it("unmount thì ngắt kết nối", () => {
    const { unmount } = render(<AppProvider><Room /></AppProvider>);
    unmount();
    expect(clients[0].calls.at(-1)).toBe("disconnect");
  });
});
