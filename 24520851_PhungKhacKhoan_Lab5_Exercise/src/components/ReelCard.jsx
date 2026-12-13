import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import Ticker from "./Ticker.jsx";

// Ex 1.1 — Contract: reel = { _id, title, player, stage, videoUrl, posterUrl, fps, ... }
// Vào khung nhìn ≥ 75% thì phát, ra khỏi thì dừng để trả bộ giải mã phần cứng.
export default function ReelCard({ reel, children }) {
  const containerRef = useRef(null);
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      const video = videoRef.current;
      if (!video) return;
      if (entry.isIntersecting) {
        // play() trả Promise và reject khi trình duyệt chặn autoplay có tiếng, hoặc khi pause() chen ngang.
        video.play().catch((err) => {
          if (err.name !== "NotAllowedError") return;
          video.muted = true; // phát lại ngay ở chế độ tắt tiếng
          setMuted(true);
          video.play().catch(() => {});
        });
      } else {
        video.pause();
      }
    }, { threshold: 0.75 });
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  function togglePlayback() {
    const video = videoRef.current;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  return (
    <article ref={containerRef} className="reel" aria-label={reel.title} data-reel={reel._id}>
      {/* Trạng thái nút lấy từ sự kiện thật của <video>, không tự đoán sau khi gọi play(). */}
      <video
        ref={videoRef}
        src={reel.videoUrl}
        poster={reel.posterUrl}
        muted={muted}
        loop
        playsInline
        preload="metadata"
        aria-label={`Clip mô phỏng: ${reel.title}`}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      <div className="reel-actions">
        <button type="button" className="icon-button" aria-pressed={isPlaying} aria-label="Phát clip" onClick={togglePlayback}>
          {isPlaying ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
        </button>
        <button type="button" className="icon-button" aria-pressed={!muted} aria-label="Bật tiếng" onClick={() => setMuted((m) => !m)}>
          {muted ? <VolumeX aria-hidden="true" /> : <Volume2 aria-hidden="true" />}
        </button>
        {children}
      </div>
      <div className="reel-caption">
        <h2>{reel.title}</h2>
        <p>{reel.player} · {reel.stage}</p>
        <Ticker text={`${reel.fps} fps · giật dọc ${reel.verticalRecoilDeg}° · lệch tiếng ${reel.syncOffsetMs} ms · dữ liệu mô phỏng`} />
      </div>
    </article>
  );
}
