import { Link } from "react-router";

const ITEMS = [
  { to: "/reels", title: "HW1 · Telemetry Reels Platform", text: "Feed dọc 60fps, HUD telemetry, mỗi người ký ủng hộ một lần (HTTP 409)." },
];

export default function Home() {
  return (
    <section aria-labelledby="home-title">
      <h1 id="home-title">Lab 5 — Homework</h1>
      <ul className="hw-list">
        {ITEMS.map((i) => <li key={i.to} className="card"><h2><Link to={i.to}>{i.title}</Link></h2><p>{i.text}</p></li>)}
      </ul>
    </section>
  );
}
