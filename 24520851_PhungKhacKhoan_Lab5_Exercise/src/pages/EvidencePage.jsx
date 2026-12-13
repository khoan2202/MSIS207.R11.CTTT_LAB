import EvidenceFilters from "../components/EvidenceFilters.jsx";
import EvidenceGrid from "../components/EvidenceGrid.jsx";
import { ProbePanel, RenderProbe } from "../components/RenderProbe.jsx";

export default function EvidencePage() {
  return (
    <section aria-labelledby="evidence-title">
      <h1 id="evidence-title">Sprint 1 — #JusticeForHimassTanVuu Evidence Dashboard</h1>
      <p className="notice">Dữ liệu mô phỏng phục vụ bài lab: clip và số liệu telemetry do sinh viên tạo, không phải bằng chứng thật.</p>
      <RenderProbe id="EvidenceFilters"><EvidenceFilters /></RenderProbe>
      <RenderProbe id="EvidenceGrid"><EvidenceGrid /></RenderProbe>
      <ProbePanel ids={["ThemeToggle", "EvidenceGrid"]} />
    </section>
  );
}
