import { Megaphone } from "lucide-react";
import ReelCard from "../components/ReelCard.jsx";
import Skeleton from "../components/Skeleton.jsx";
import { useReels } from "../hooks/useReels.js";
import "../styles/Reels.css";

export default function ReelsPage() {
  const { status, reels, error, endorse } = useReels();
  return (
    <section aria-labelledby="reels-title">
      <h1 id="reels-title" className="visually-hidden">Sprint 2 — Handcam POV Reels</h1>
      <p role="alert" className="error-text">{error && `Lỗi: ${error}`}</p>
      {status === "loading" && <Skeleton lines={6} minHeight={600} label="Đang tải clip…" />}
      {status === "ready" && (
        <div className="reels-feed" tabIndex={0} role="region" aria-label="Danh sách clip, cuộn dọc để chuyển">
          {reels.map((reel) => (
            <ReelCard key={reel._id} reel={reel}>
              <button type="button" className="icon-button" aria-label={`Ủng hộ clip ${reel.title}`} onClick={() => endorse(reel._id)}>
                <Megaphone aria-hidden="true" />
              </button>
              <output className="endorse-count" aria-label="Số lượt ủng hộ">{reel.endorsements}</output>
            </ReelCard>
          ))}
        </div>
      )}
    </section>
  );
}
