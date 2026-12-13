export default function EvidenceCard({ clip }) {
  return (
    <article className="evidence-card">
      <img src={clip.posterUrl} alt="" width="540" height="960" loading="lazy" />
      <div>
        <h2>{clip.title}</h2>
        <p className="muted">{clip.player} · {clip.stage}</p>
        <p className="telemetry-line">{clip.fps} fps · {clip.verticalRecoilDeg}° · lệch {clip.syncOffsetMs} ms</p>
      </div>
    </article>
  );
}
