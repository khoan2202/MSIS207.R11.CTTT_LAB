// Hàm thuần dùng chung: HUD (HW1), API và tool của agent (HW2).

// Mốc giật dọc trung bình theo khu vực máy chủ — số liệu mô phỏng.
export const ZONE_BASELINE = { SEA: 13.0, KR: 12.2, EU: 13.8 };
export const ZONES = Object.keys(ZONE_BASELINE);

export const calcZoneDelta = (recoilDeg, zone) => Math.round((recoilDeg - ZONE_BASELINE[zone]) * 10) / 10;

// Ngưỡng theo slide 30: 60 fps ±1% (≥ 59.4) NOMINAL, 55–59.4 MARGINAL, dưới 55 DESYNC.
export function badgeOf(fps) {
  if (fps >= 59.4) return "NOMINAL";
  return fps >= 55 ? "MARGINAL" : "DESYNC";
}

// Chuỗi mẫu 100 ms trong 2 giây, sinh từ telemetry tổng của clip. Tất định: gọi lại luôn ra cùng kết quả.
export function buildSamples({ fps, verticalRecoilDeg, syncOffsetMs }) {
  return Array.from({ length: 20 }, (_, i) => {
    const wave = Math.sin(i * 1.3);
    return {
      tMs: i * 100,
      recoilDeg: Math.round(verticalRecoilDeg * (1 + 0.08 * wave) * 100) / 100,
      desyncMs: Math.round(syncOffsetMs * (1 + 0.1 * wave)),
      frameDeltaMs: Math.round((1000 / fps) * (1 + (60 - fps) * 0.01 * wave) * 100) / 100,
    };
  });
}

// Độ ổn định khung hình: khung trung bình / khung chậm nhất, tính theo %.
export function fpsStability(samples) {
  const deltas = samples.map((s) => s.frameDeltaMs);
  const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length;
  return Math.round((avg / Math.max(...deltas)) * 1000) / 10;
}

export function summarizeTelemetry(reel) {
  const samples = buildSamples(reel);
  return {
    reelId: String(reel._id),
    title: reel.title,
    simulated: true,
    fps: reel.fps,
    status: badgeOf(reel.fps),
    fpsStabilityPct: fpsStability(samples),
    verticalRecoilDeg: reel.verticalRecoilDeg,
    syncOffsetMs: reel.syncOffsetMs,
    samples,
  };
}

// So thời điểm quay clip với các mốc đã công bố. Chỉ so thời gian, không kết luận đúng sai.
export function compareTimeline(reel, timeline) {
  const recorded = new Date(reel.recordedAt).getTime();
  return {
    reelId: String(reel._id),
    title: reel.title,
    recordedAt: new Date(recorded).toISOString(),
    simulated: true,
    note: "Thời điểm quay và telemetry là dữ liệu mô phỏng; kết quả không chứng minh hay bác bỏ án phạt.",
    events: timeline.map((e) => {
      const hours = Math.round(((new Date(e.at).getTime() - recorded) / 3_600_000) * 10) / 10;
      return { id: e.id, title: e.title, at: e.at, source: e.source.url, hoursFromClip: hours, clipIsBefore: hours > 0 };
    }),
  };
}
