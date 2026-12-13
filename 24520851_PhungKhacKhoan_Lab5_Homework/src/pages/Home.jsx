import { Link } from "react-router";

const ITEMS = [];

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
