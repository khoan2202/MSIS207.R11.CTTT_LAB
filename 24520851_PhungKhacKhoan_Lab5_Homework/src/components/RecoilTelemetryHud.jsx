import { badgeOf, calcZoneDelta } from "../../shared/telemetry.js";
import Ticker from "./Ticker.jsx";

const LABEL = { NOMINAL: "Ổn định", MARGINAL: "Hơi giật", DESYNC: "Lệch hình và tiếng" };
const signed = (n) => `${n > 0 ? "+" : ""}${n.toLocaleString("vi-VN")}`;

// Toàn bộ là giá trị suy ra lúc render. Phép tính rất nhẹ nên không cần useMemo.
export default function RecoilTelemetryHud({ telemetry, zone }) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry;
  const badge = badgeOf(fps);
  const delta = calcZoneDelta(verticalRecoilDeg, zone);
  return (
    <div className="hud">
      {/* Trạng thái có chữ, không chỉ dựa vào màu (WCAG 1.4.1). */}
      <p className={`hud-badge hud-${badge.toLowerCase()}`}>{badge} · {LABEL[badge]}</p>
      <dl>
        <div><dt>fps</dt><dd>{fps.toFixed(1)}</dd></div>
        <div><dt>Giật dọc</dt><dd>{verticalRecoilDeg.toFixed(1)}°</dd></div>
        <div><dt>So với {zone}</dt><dd>{signed(delta)}°</dd></div>
        <div><dt>Lệch tiếng</dt><dd>{signed(syncOffsetMs)} ms</dd></div>
      </dl>
      <Ticker text={`Telemetry mô phỏng · ${fps.toFixed(1)} fps · giật ${verticalRecoilDeg}° · lệch ${syncOffsetMs} ms`} />
    </div>
  );
}
