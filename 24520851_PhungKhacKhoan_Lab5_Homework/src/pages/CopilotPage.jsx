import { useCallback, useEffect, useState } from "react";
import AgentPanel from "../components/AgentPanel.jsx";
import ConsentDialog from "../components/ConsentDialog.jsx";
import RecoilChart from "../components/RecoilChart.jsx";
import { fetchDrafts, fetchTelemetry, fetchTimeline, prepareAppeal, saveDraft } from "../agent/copilotService.js";
import { useCopilotTools } from "../agent/useCopilotTools.js";
import { useAuth } from "../context/AuthProvider.jsx";
import { REQUESTED_ACTIONS } from "../../shared/appeal.js";
import { REELS } from "../../shared/evidence.js";
import styles from "./CopilotPage.module.css";

const SAMPLE_ID = REELS[5]._id;
const SAMPLES = {
  queryEvidenceTelemetry: { reelId: SAMPLE_ID },
  compareBanTimeline: { reelId: SAMPLE_ID },
  draftCommunityAppeal: { reelId: SAMPLE_ID, requestedAction: "review-penalty", summary: "Cộng đồng đề nghị xem xét lại mức phạt để tương xứng với hành vi vi phạm." },
};


function ClipReport({ reelId }) {
  const [report, setReport] = useState({ id: null });
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([fetchTelemetry(reelId, controller.signal), fetchTimeline(reelId, controller.signal)])
      .then(([telemetry, timeline]) => setReport({ id: reelId, telemetry, timeline }))
      .catch((err) => { if (!controller.signal.aborted) setReport({ id: reelId, error: err.message }); });
    return () => controller.abort();
  }, [reelId]);

  // "Đang tải" là trạng thái suy ra: báo cáo hiện có không phải của clip đang chọn.
  if (report.id !== reelId) return <p className="muted" role="status">Đang tải telemetry…</p>;
  if (report.error) return <p role="alert" className="error-text">{report.error}</p>;
  const t = report.telemetry;
  return (
    <>
      <dl className={styles.stats}>
        <div><dt>Trạng thái</dt><dd>{t.status}</dd></div>
        <div><dt>fps</dt><dd>{t.fps}</dd></div>
        <div><dt>Ổn định khung hình</dt><dd>{t.fpsStabilityPct}%</dd></div>
        <div><dt>Giật dọc</dt><dd>{t.verticalRecoilDeg}°</dd></div>
        <div><dt>Lệch tiếng</dt><dd>{t.syncOffsetMs} ms</dd></div>
      </dl>
      <RecoilChart samples={t.samples} />
      <h2>So với mốc công bố</h2>
      <ul className={styles.events}>
        {report.timeline.events.map((e) => (
          <li key={e.id}><a href={e.source} target="_blank" rel="noreferrer">{e.title}</a>: clip quay {e.clipIsBefore ? "trước" : "sau"} {Math.abs(e.hoursFromClip).toLocaleString("vi-VN")} giờ</li>
        ))}
      </ul>
      <p className="muted">{report.timeline.note}</p>
    </>
  );
}

function DraftForm({ reelId, disabled, onSaved }) {
  const [summary, setSummary] = useState("");
  const [requestedAction, setAction] = useState("review-penalty");
  const [notice, setNotice] = useState("");
  async function submit(e) {
    e.preventDefault();
    try {
      const { appeal } = prepareAppeal({ reelId, requestedAction, summary });
      onSaved(await saveDraft(appeal));
      setSummary("");
      setNotice("Đã lưu nháp.");
    } catch (err) {
      setNotice(err.message);
    }
  }
  return (
    <form onSubmit={submit} className="card">
      <h2>Soạn nháp kháng nghị</h2>
      <label className={styles.field}>Yêu cầu
        <select value={requestedAction} onChange={(e) => setAction(e.target.value)}>
          {Object.entries(REQUESTED_ACTIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label className={styles.field}>Nội dung (20–600 ký tự)
        <textarea rows={3} maxLength={600} value={summary} onChange={(e) => setSummary(e.target.value)} />
      </label>
      <button type="submit" disabled={disabled}>Lưu nháp</button>
      <p role="status" className="muted">{disabled ? "Đăng nhập để lưu nháp." : notice}</p>
    </form>
  );
}

export default function CopilotPage() {
  const { user } = useAuth();
  const uid = user?.uid;
  const [reelId, setReelId] = useState(SAMPLE_ID);
  const [store, setStore] = useState({ uid: null, drafts: [] });
  const drafts = store.uid === uid ? store.drafts : []; // đổi tài khoản thì không lộ nháp của người trước

  useEffect(() => {
    if (!uid) return undefined;
    const controller = new AbortController();
    fetchDrafts(controller.signal)
      .then((rows) => { if (!controller.signal.aborted) setStore({ uid, drafts: rows }); })
      .catch(() => {});
    return () => controller.abort();
  }, [uid]);

  const addDraft = useCallback((draft) => setStore((s) => ({ uid, drafts: [draft, ...(s.uid === uid ? s.drafts : [])] })), [uid]);
  useCopilotTools(addDraft);

  return (
    <section aria-labelledby="copilot-title">
      <h1 id="copilot-title">HW2 — Agentic Evidence Copilot</h1>
      <p className="notice">Người dùng và agent dùng chung một bộ hàm. Telemetry là dữ liệu mô phỏng; mốc xử phạt lấy từ báo, có link nguồn.</p>
      <div className={styles.layout}>
        <div className={styles.column}>
          <div className="card">
            <label className={styles.field}>Chọn clip
              <select value={reelId} onChange={(e) => setReelId(e.target.value)}>{REELS.map((r) => <option key={r._id} value={r._id}>{r.title}</option>)}</select>
            </label>
            <ClipReport reelId={reelId} />
          </div>
          <DraftForm reelId={reelId} disabled={!user} onSaved={addDraft} />
        </div>
        <div className={styles.column}>
          <AgentPanel samples={SAMPLES} />
          <section className="card" aria-labelledby="drafts-title">
            <h2 id="drafts-title">Nháp của bạn ({drafts.length})</h2>
            <ul className={styles.drafts}>
              {drafts.map((d) => (
                <li key={d._id}>
                  <strong>{REQUESTED_ACTIONS[d.requestedAction]}</strong>{d.viaAgent && <span className="muted"> · do agent soạn</span>}
                  <p>{d.summary}</p>
                  {d.flags.length > 0 && <p className={styles.flag}>{d.flags.join("; ")}</p>}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <ConsentDialog />
    </section>
  );
}
