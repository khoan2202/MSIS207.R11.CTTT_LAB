import { useState, useSyncExternalStore } from "react";
import { Bot } from "lucide-react";
import { callAgentTool, getModelContext, readTools, subscribeTools } from "../agent/modelContext.js";
import styles from "./AgentPanel.module.css";

const SAMPLES = {
  searchEvidenceClips: { player: "Himass" },
  sendSupportMessage: { roomId: "community-appeal", message: "Đề nghị ban tổ chức công bố log máy chủ." },
  mutateReelTelemetry: { reelId: "0000000000000000005a0000", fps: 30 },
};

// Đóng vai agent: liệt kê tool đang đăng ký và gọi chúng bằng JSON.
export default function AgentPanel() {
  const tools = [...useSyncExternalStore(subscribeTools, readTools).values()];
  const [selected, setSelected] = useState("");
  const [drafts, setDrafts] = useState({});
  const [output, setOutput] = useState("");
  const tool = tools.find((t) => t.name === selected) ?? tools[0];
  const input = tool ? (drafts[tool.name] ?? JSON.stringify(SAMPLES[tool.name] ?? {}, null, 2)) : "";

  async function run() {
    setOutput("Đang chạy…");
    try {
      setOutput(JSON.stringify(await callAgentTool(tool.name, JSON.parse(input)), null, 2));
    } catch (err) {
      setOutput(`Lỗi: ${err.message}`);
    }
  }

  return (
    <section className={`card ${styles.panel}`} aria-labelledby="agent-title">
      <h2 id="agent-title"><Bot aria-hidden="true" /> Agent giả lập (WebMCP)</h2>
      <p className="muted">{getModelContext() ? "Trình duyệt có WebMCP: tool đã đăng ký với trình duyệt." : "Trình duyệt chưa có WebMCP: gọi tool qua bảng này."}</p>
      {!tool ? <p>Chưa có tool nào được đăng ký.</p> : (
        <>
          <label className={styles.field}>
            Tool
            <select value={tool.name} onChange={(e) => setSelected(e.target.value)}>
              {tools.map((t) => <option key={t.name}>{t.name}</option>)}
            </select>
          </label>
          <p className="muted">
            <span className={`${styles.badge} ${tool.readOnlyHint ? styles.read : styles.write}`}>{tool.readOnlyHint ? "chỉ đọc" : "ghi dữ liệu"}</span> {tool.description}
          </p>
          <label className={styles.field}>
            Tham số JSON
            <textarea rows={4} spellCheck={false} value={input} onChange={(e) => setDrafts({ ...drafts, [tool.name]: e.target.value })} />
          </label>
          <button type="button" onClick={run}>Agent gọi tool</button>
          <pre className={styles.output} role="status" tabIndex={0} aria-label="Kết quả tool">{output || "Chưa có kết quả."}</pre>
        </>
      )}
    </section>
  );
}
