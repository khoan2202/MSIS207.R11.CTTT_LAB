import { memo } from "react";
import AgentPanel from "../components/AgentPanel.jsx";
import ConsentDialog from "../components/ConsentDialog.jsx";
import { ProbePanel, RenderProbe } from "../components/RenderProbe.jsx";
import { useAppDispatch, useAppState } from "../context/AppProvider.jsx";
import { useTelemetryMutationTool } from "../hooks/useTelemetryMutationTool.js";

// Thử thách A — thẻ chỉ đọc nhận đúng giá trị mình cần qua props + memo
// => action không liên quan không làm thẻ render lại.
const InfoCard = memo(function InfoCard({ id, label, value }) {
  return <RenderProbe id={id}><div className="card"><p className="muted">{label}</p><strong>{value}</strong></div></RenderProbe>;
});

function ReadOnlyCards() {
  const { theme, evidenceList, currentPage } = useAppState();
  return (
    <div className="hw-list">
      <InfoCard id="Thẻ giao diện" label="Giao diện" value={theme} />
      <InfoCard id="Thẻ số clip" label="Số clip" value={evidenceList.length} />
      <InfoCard id="Thẻ fps #1" label="fps của clip #1" value={evidenceList[0]?.fps ?? "—"} />
      <InfoCard id="Thẻ trang" label="Trang hiện tại" value={currentPage} />
    </div>
  );
}

function NextPageButton() {
  const dispatch = useAppDispatch();
  return <button type="button" onClick={() => dispatch({ type: "NEXT_PAGE" })}>Tăng trang (chỉ dùng dispatch)</button>;
}

export default function DefensePage() {
  useTelemetryMutationTool();
  return (
    <section aria-labelledby="defense-title">
      <h1 id="defense-title">Live Defense — Thử thách A và D</h1>
      <h2>A · Split Context</h2>
      <RenderProbe id="Nút dispatch"><NextPageButton /></RenderProbe>
      <ReadOnlyCards />
      <ProbePanel ids={["Nút dispatch", "Thẻ giao diện", "Thẻ số clip", "Thẻ fps #1", "Thẻ trang"]} />
      <h2>D · Tool nguy hiểm phải xin phép</h2>
      <AgentPanel />
      <ConsentDialog />
    </section>
  );
}
