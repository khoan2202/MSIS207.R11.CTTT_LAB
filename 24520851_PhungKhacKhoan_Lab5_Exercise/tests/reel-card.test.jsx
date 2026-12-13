import { act, render, screen } from "@testing-library/react";
import fs from "node:fs";
import ReelCard from "../src/components/ReelCard.jsx";
import { EVIDENCE } from "../shared/evidence.js";
import { installFakeObserver } from "./fake-observer.js";

let observers;
let play;
let pause;
beforeEach(() => {
  observers = installFakeObserver();
  play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
  pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

describe("Ex 1.1 — ReelCard", () => {
  it("threshold 0.75; vào khung nhìn thì play, ra thì pause, unmount thì disconnect", () => {
    const { unmount } = render(<ReelCard reel={EVIDENCE[0]} />);
    expect(observers).toHaveLength(1);
    expect(observers[0].options.threshold).toBe(0.75);
    act(() => observers[0].emit(true));
    expect(play).toHaveBeenCalledTimes(1);
    act(() => observers[0].emit(false));
    expect(pause).toHaveBeenCalledTimes(1);
    unmount();
    expect(observers[0].disconnected).toBe(true);
  });

  it("trình duyệt chặn autoplay: không có unhandled rejection, clip về trạng thái tắt tiếng", async () => {
    play.mockRejectedValue(new DOMException("blocked", "NotAllowedError"));
    render(<ReelCard reel={EVIDENCE[0]} />);
    await act(async () => observers[0].emit(true));
    expect(screen.getByRole("button", { name: "Bật tiếng" }).getAttribute("aria-pressed")).toBe("false");
  });

  it("aria-pressed đi theo sự kiện thật của video", () => {
    const { container } = render(<ReelCard reel={EVIDENCE[0]} />);
    const btn = screen.getByRole("button", { name: "Phát clip" });
    act(() => { container.querySelector("video").dispatchEvent(new Event("play")); });
    expect(btn.getAttribute("aria-pressed")).toBe("true");
  });

  it("CSS có scroll-snap, object-fit cover, 100dvh và tắt chuyển động khi người dùng yêu cầu", () => {
    const css = fs.readFileSync("src/styles/Reels.css", "utf8");
    for (const rule of ["scroll-snap-type: y mandatory", "object-fit: cover", "100dvh", "prefers-reduced-motion: reduce", "@keyframes marquee"]) expect(css).toContain(rule);
  });
});
