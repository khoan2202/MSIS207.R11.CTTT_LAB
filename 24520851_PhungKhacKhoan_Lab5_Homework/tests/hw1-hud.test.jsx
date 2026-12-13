import { render, screen } from "@testing-library/react";
import RecoilTelemetryHud from "../src/components/RecoilTelemetryHud.jsx";
import { badgeOf, buildSamples, calcZoneDelta, fpsStability } from "../shared/telemetry.js";

describe("HW1 — Telemetry HUD", () => {
  it("ngưỡng badge đúng tại biên", () => {
    expect([60, 59.4, 59.39, 55, 54.99].map(badgeOf)).toEqual(["NOMINAL", "NOMINAL", "MARGINAL", "MARGINAL", "DESYNC"]);
  });
  it("chênh lệch theo khu vực không bị sai số dấu phẩy động", () => {
    expect(calcZoneDelta(14.2, "SEA")).toBe(1.2);
    expect(calcZoneDelta(11.8, "KR")).toBe(-0.4);
  });
  it("mẫu telemetry tất định; clip 60 fps ổn định hơn clip 52 fps", () => {
    const a = { fps: 60, verticalRecoilDeg: 14.2, syncOffsetMs: 0 };
    expect(buildSamples(a)).toEqual(buildSamples(a));
    expect(fpsStability(buildSamples(a))).toBe(100);
    expect(fpsStability(buildSamples({ ...a, fps: 52 }))).toBeLessThan(95);
  });
  it("hiện số liệu, đổi khu vực thì tính lại, luôn có nhãn mô phỏng", () => {
    const telemetry = { fps: 52, verticalRecoilDeg: 19.7, syncOffsetMs: 46 };
    const { rerender } = render(<RecoilTelemetryHud telemetry={telemetry} zone="SEA" />);
    expect(screen.getByText(/DESYNC/)).toBeTruthy();
    expect(screen.getByText("+6,7°")).toBeTruthy();
    rerender(<RecoilTelemetryHud telemetry={telemetry} zone="KR" />);
    expect(screen.getByText("+7,5°")).toBeTruthy();
    expect(screen.getAllByText(/mô phỏng/).length).toBeGreaterThan(0);
  });
});
