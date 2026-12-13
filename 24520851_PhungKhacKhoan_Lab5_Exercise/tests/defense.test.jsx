import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppProvider } from "../src/context/AppProvider.jsx";
import DefensePage from "../src/pages/DefensePage.jsx";
import { readTools } from "../src/agent/modelContext.js";
import { readProbes, resetProbes } from "../src/components/RenderProbe.jsx";
import { EVIDENCE } from "../shared/evidence.js";

const setup = () => render(<AppProvider overrides={{ evidenceList: EVIDENCE }}><DefensePage /></AppProvider>);

describe("Live Defense", () => {
  it("A: bấm nút dispatch 5 lần, thẻ không liên quan render 0 lần", async () => {
    setup();
    act(() => resetProbes());
    for (let i = 0; i < 5; i += 1) await userEvent.click(screen.getByRole("button", { name: /Tăng trang/ }));
    expect(readProbes()).toEqual({ "Thẻ trang": 5 });
  });

  it("D: tool dừng chờ đồng ý, từ chối thì không đổi, đồng ý mới đổi; unmount thì gỡ tool", async () => {
    const { unmount } = setup();
    const fps = () => screen.getByText("fps của clip #1").nextSibling.textContent;
    await userEvent.click(screen.getByRole("button", { name: "Agent gọi tool" }));
    expect(fps()).toBe("60");
    await userEvent.click(await screen.findByRole("button", { name: "Từ chối" }));
    expect(fps()).toBe("60");
    await userEvent.click(screen.getByRole("button", { name: "Agent gọi tool" }));
    await userEvent.click(await screen.findByRole("button", { name: "Đồng ý" }));
    expect(fps()).toBe("30");
    unmount();
    expect(readTools().has("mutateReelTelemetry")).toBe(false);
  });
});
