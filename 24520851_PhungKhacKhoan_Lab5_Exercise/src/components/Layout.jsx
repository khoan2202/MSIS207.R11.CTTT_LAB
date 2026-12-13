import { NavLink, Outlet } from "react-router";
import ThemeToggle from "./ThemeToggle.jsx";
import { RenderProbe } from "./RenderProbe.jsx";

const NAV = [
  { to: "/", label: "Trang chủ", end: true },
  { to: "/evidence", label: "Sprint 1 · Evidence" },
  { to: "/reels", label: "Sprint 2 · Reels" },
  { to: "/chat", label: "Sprint 3 · Chat" },
  { to: "/defense", label: "Live Defense" },
];

// Layout KHÔNG đọc AppState => không render lại khi phân trang hay khi có dữ liệu live.
export default function Layout() {
  return (
    <>
      <a className="skip-link" href="#main">Bỏ qua tới nội dung chính</a>
      <header className="app-header">
        <div>
          <p className="app-title">Lab 5 — Real-Time &amp; Agentic Web</p>
          <nav className="main-nav" aria-label="Chọn bài Exercise">
            {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end}>{n.label}</NavLink>)}
          </nav>
        </div>
        <RenderProbe id="ThemeToggle"><ThemeToggle /></RenderProbe>
      </header>
      <main id="main" className="page" tabIndex={-1}><Outlet /></main>
    </>
  );
}
