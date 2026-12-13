import { Link } from "react-router";

const ITEMS = [
  { to: "/reels", title: "HW1 · Telemetry Reels Platform", text: "Feed dọc 60fps, HUD telemetry, mỗi người ký ủng hộ một lần (HTTP 409)." },
  { to: "/copilot", title: "HW2 · Agentic WebMCP Copilot", text: "Ba tool WebMCP, schema Zod, cổng xin phép, llms.txt." },
  { to: "/chat", title: "HW3 · Multi-Room Real-Time Chat", text: "Hai phòng, Change Streams, đúng 1 WebSocket, drawer theo container query." },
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
