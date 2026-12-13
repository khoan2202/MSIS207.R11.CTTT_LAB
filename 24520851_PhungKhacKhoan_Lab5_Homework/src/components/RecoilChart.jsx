import styles from "../pages/CopilotPage.module.css";

// Đường giật dọc theo thời gian. Số liệu đầy đủ đã có ở bảng bên trên nên SVG chỉ cần một nhãn tóm tắt.
export default function RecoilChart({ samples }) {
  const values = samples.map((s) => s.recoilDeg);
  const min = Math.min(...values);
  const span = Math.max(...values) - min || 1;
  const d = samples.map((s, i) => `${i ? "L" : "M"}${(i / (samples.length - 1)) * 100} ${38 - ((s.recoilDeg - min) / span) * 36}`).join(" ");
  return (
    <svg className={styles.chart} viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label={`Góc giật dọc trong 2 giây, từ ${min}° đến ${min + span}°`}>
      <path d={d} />
    </svg>
  );
}
