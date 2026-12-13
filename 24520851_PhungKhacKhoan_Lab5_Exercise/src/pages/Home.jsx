import { Link } from "react-router";

const ITEMS = [
  { to: "/evidence", title: "Sprint 1 · Evidence Dashboard", text: "Pure useReducer, Split Context, phân trang derived, container query." },
  { to: "/reels", title: "Sprint 2 · Handcam POV Reels", text: "Scroll-snap 100dvh, IntersectionObserver, đếm ủng hộ bằng $inc." },
  { to: "/chat", title: "Sprint 3 · Real-Time Agentic Chat", text: "Change Streams, đúng 1 WebSocket, Firebase Auth, WebMCP có xin phép." },
  { to: "/defense", title: "Live Defense", text: "Thử thách A (Split Context) và D (tool nguy hiểm). B nằm ở Sprint 1, C chạy bằng npm run burst." },
];

export default function Home() {
  return (
    <section aria-labelledby="home-title">
      <h1 id="home-title">Lab 5 — Exercise</h1>
      <ul className="hw-list">
        {ITEMS.map((i) => <li key={i.to} className="card"><h2><Link to={i.to}>{i.title}</Link></h2><p>{i.text}</p></li>)}
      </ul>
    </section>
  );
}
