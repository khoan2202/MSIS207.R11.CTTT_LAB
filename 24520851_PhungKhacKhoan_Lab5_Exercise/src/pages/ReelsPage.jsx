import { EVIDENCE } from "../../shared/evidence.js";
import ReelCard from "../components/ReelCard.jsx";
import "../styles/Reels.css";

export default function ReelsPage() {
  return (
    <section aria-labelledby="reels-title">
      <h1 id="reels-title" className="visually-hidden">Sprint 2 — Handcam POV Reels</h1>
      <div className="reels-feed" tabIndex={0} role="region" aria-label="Danh sách clip, cuộn dọc để chuyển">
        {EVIDENCE.slice(0, 6).map((reel) => <ReelCard key={reel._id} reel={reel} />)}
      </div>
    </section>
  );
}
