import { StrictMode } from "react";
import { render } from "@testing-library/react";
import { callAgentTool, getModelContext, readTools } from "../src/agent/modelContext.js";
import { useEvidenceMcp } from "../src/hooks/useEvidenceMcp.js";
import { EVIDENCE } from "../shared/evidence.js";

function Tools() { useEvidenceMcp(EVIDENCE); return null; }
afterEach(() => { delete navigator.modelContext; delete document.modelContext; });

describe("Ex 3.1 — searchEvidenceClips", () => {
  it("trình duyệt không có WebMCP: không crash, agent giả lập vẫn gọi được", async () => {
    expect(getModelContext()).toBeNull();
    render(<Tools />);
    const result = await callAgentTool("searchEvidenceClips", { player: "Himass" });
    expect(result).toMatchObject({ total: 10, simulated: true });
    await expect(callAgentTool("searchEvidenceClips", { player: "<script>" })).rejects.toThrow(/player phải là/);
  });

  it("API theo slide (navigator.modelContext): đăng ký chỉ đọc và unregisterTool khi unmount", () => {
    navigator.modelContext = { registerTool: vi.fn(), unregisterTool: vi.fn() };
    const { unmount } = render(<Tools />);
    expect(navigator.modelContext.registerTool.mock.calls[0][0]).toMatchObject({ name: "searchEvidenceClips", readOnlyHint: true, annotations: { readOnlyHint: true } });
    unmount();
    expect(navigator.modelContext.unregisterTool).toHaveBeenCalledWith("searchEvidenceClips");
    expect(readTools().size).toBe(0);
  });

  it("API đặc tả mới (document.modelContext): gỡ bằng AbortSignal, StrictMode không để lại tool ma", () => {
    const alive = new Set();
    document.modelContext = {
      registerTool: (tool, { signal }) => new Promise((_, reject) => {
        alive.add(signal);
        signal.addEventListener("abort", () => { alive.delete(signal); reject(signal.reason); });
      }),
    };
    const { unmount } = render(<StrictMode><Tools /></StrictMode>);
    expect(alive.size).toBe(1);
    expect(readTools().size).toBe(1);
    unmount();
    expect(alive.size).toBe(0);
  });
});
