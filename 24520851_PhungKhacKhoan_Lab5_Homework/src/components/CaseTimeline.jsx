import { CASE_TIMELINE } from "../../shared/evidence.js";

export default function CaseTimeline() {
  return (
    <section className="card" aria-labelledby="timeline-title">
      <h2 id="timeline-title">Mốc sự kiện (theo báo)</h2>
      <ol className="timeline">
        {CASE_TIMELINE.map((e) => (
          <li key={e.id}>
            <time dateTime={e.at}>{new Date(e.at).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" })}</time>
            <strong>{e.title}</strong>
            <p>{e.summary} <a href={e.source.url} target="_blank" rel="noreferrer">Nguồn: {e.source.name}</a></p>
          </li>
        ))}
      </ol>
    </section>
  );
}
