import { Profiler, useSyncExternalStore } from "react";

// Đếm số lần một vùng giao diện được commit bằng <Profiler> của React.
// Bộ đếm nằm ngoài React để việc đếm không tự gây thêm lần render cho vùng đang đo.
// Chỉ có số liệu ở chế độ dev: bản production của react-dom tắt Profiler.
let counts = {};
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());
const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };

export function record(id) {
  counts = { ...counts, [id]: (counts[id] ?? 0) + 1 };
  queueMicrotask(emit);
}
export function resetProbes() {
  counts = {};
  emit();
}
export const readProbes = () => counts;

export function RenderProbe({ id, children }) {
  return <Profiler id={id} onRender={record}>{children}</Profiler>;
}

export function ProbePanel({ ids }) {
  const snapshot = useSyncExternalStore(subscribe, readProbes);
  return (
    <aside className="card probe-panel" aria-label="Số lần render đo bằng Profiler">
      <strong>React Profiler</strong>
      <dl>
        {ids.map((id) => <div key={id}><dt>{id}</dt><dd data-probe={id}>{snapshot[id] ?? 0}</dd></div>)}
      </dl>
      <button type="button" className="secondary" onClick={resetProbes}>Đặt lại bộ đếm</button>
    </aside>
  );
}
