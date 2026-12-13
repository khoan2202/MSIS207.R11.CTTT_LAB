import { useState } from "react";
import { Megaphone } from "lucide-react";
import CaseTimeline from "../components/CaseTimeline.jsx";
import RecoilTelemetryHud from "../components/RecoilTelemetryHud.jsx";
import ReelCard from "../components/ReelCard.jsx";
import Skeleton from "../components/Skeleton.jsx";
import { filterReels } from "../components/reelView.js";
import { useAppDispatch, useAppState } from "../context/AppProvider.jsx";
import { useAuth } from "../context/AuthProvider.jsx";
import { useEndorse, useLoadReels, useLoadSignatures } from "../hooks/useReels.js";
import { PLAYERS, STAGES } from "../../shared/evidence.js";
import { ZONES } from "../../shared/telemetry.js";
import "../styles/Reels.css";

export default function ReelsPage() {
  const { reels, reelsStatus, reelsError, player, stage, zone, signed } = useAppState();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const [notice, setNotice] = useState("");
  const endorse = useEndorse();
  useLoadReels();
  useLoadSignatures();

  const visible = filterReels(reels, { player, stage });
  const setFilter = (payload) => dispatch({ type: "SET_FILTER", payload });

  return (
    <section aria-labelledby="reels-title">
      <h1 id="reels-title">HW1 — #JusticeForHimassTanVuu Telemetry Reels</h1>
      <p className="notice">Clip và telemetry là <strong>dữ liệu mô phỏng</strong> cho bài tập, không phải bằng chứng thật. Mốc sự kiện ở cuối trang có dẫn nguồn báo.</p>
      <div className="reel-filters">
        <div role="group" aria-label="Lọc theo người chơi" className="chips">
          {["", ...PLAYERS].map((p) => (
            <button key={p || "all"} type="button" className={p === player ? "" : "secondary"} aria-pressed={p === player} onClick={() => setFilter({ player: p })}>{p || "Tất cả"}</button>
          ))}
        </div>
        <label>Vòng đấu
          <select value={stage} onChange={(e) => setFilter({ stage: e.target.value })}>
            <option value="">Tất cả</option>
            {STAGES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label>So với khu vực
          <select value={zone} onChange={(e) => setFilter({ zone: e.target.value })}>{ZONES.map((z) => <option key={z}>{z}</option>)}</select>
        </label>
      </div>
      <p role="status" className="muted center">{notice || `${visible.length} clip${user ? "" : " · đăng nhập để ký ủng hộ"}`}</p>

      {reelsStatus === "loading" && <Skeleton lines={6} minHeight={600} label="Đang tải clip…" />}
      {reelsStatus === "error" && <p role="alert" className="error-text center">Không tải được clip: {reelsError}</p>}
      {reelsStatus === "ready" && visible.length === 0 && <p className="card">Không có clip nào khớp bộ lọc.</p>}
      {visible.length > 0 && (
        // key đổi theo bộ lọc => feed cuộn về clip đầu tiên
        <div key={`${player}|${stage}`} className="reels-feed" tabIndex={0} role="region" aria-label="Danh sách clip, cuộn dọc để chuyển">
          {visible.map((reel) => {
            const isSigned = Boolean(signed[reel._id]);
            return (
              <ReelCard key={reel._id} reel={reel} hud={<RecoilTelemetryHud telemetry={reel} zone={zone} />}>
                <button type="button" className={`icon-button ${isSigned ? "signed" : ""}`} aria-pressed={isSigned} aria-disabled={isSigned || !user} aria-label={`Ký ủng hộ ${reel.title}`}
                  onClick={async () => {
                    if (!user) return setNotice("Hãy đăng nhập để ký ủng hộ.");
                    if (isSigned) return setNotice("Bạn đã ký ủng hộ clip này rồi.");
                    setNotice(await endorse(reel));
                  }}>
                  <Megaphone aria-hidden="true" />
                </button>
                <p className="endorse-count"><span className="visually-hidden">Số chữ ký: </span>{reel.endorsements}</p>
              </ReelCard>
            );
          })}
        </div>
      )}
      <CaseTimeline />
    </section>
  );
}
