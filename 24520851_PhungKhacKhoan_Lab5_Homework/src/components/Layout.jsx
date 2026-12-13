import { NavLink, Outlet } from "react-router";
import AuthButton from "./AuthButton.jsx";
import ThemeToggle from "./ThemeToggle.jsx";

const NAV = [
  { to: "/", label: "Trang chủ", end: true },
  { to: "/reels", label: "HW1 · Telemetry Reels" },
  { to: "/copilot", label: "HW2 · Agentic Copilot" },
  { to: "/chat", label: "HW3 · Multi-Room Chat" },
];

export default function Layout() {
  return (
    <>
      <a className="skip-link" href="#main">Bỏ qua tới nội dung chính</a>
      <header className="app-header">
        <div>
          <p className="app-title">Lab 5 Homework — 24520851</p>
          <nav className="main-nav" aria-label="Chọn bài Homework">
            {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end}>{n.label}</NavLink>)}
          </nav>
        </div>
        <div className="header-tools"><AuthButton /><ThemeToggle /></div>
      </header>
      <main id="main" className="page" tabIndex={-1}><Outlet /></main>
    </>
  );
}
