// Dữ liệu GIẢ LẬP dùng cho seed, test và màn hình Sprint 1.
// Tên người chơi và bối cảnh lấy theo đề Lab 5; số liệu telemetry do sinh viên tự đặt,
// KHÔNG phải bằng chứng thật. fps khớp với fps đã mã hóa của clip trong public/clips.
const CLIPS = [
  { file: "r1", fps: 60, recoil: 14.2, sync: 0 },
  { file: "r2", fps: 60, recoil: 11.8, sync: 4 },
  { file: "r3", fps: 60, recoil: 17.5, sync: -3 },
  { file: "r4", fps: 57, recoil: 13.1, sync: 18 },
  { file: "r5", fps: 60, recoil: 9.4, sync: 2 },
  { file: "r6", fps: 52, recoil: 19.7, sync: 46 },
];
const STAGES = ["Vòng bảng", "Tứ kết", "Bán kết", "Chung kết"];
const SCENES = ["Giữ tâm súng trường 100 m", "Phản xạ xoay 180°", "Ghìm tâm khi di chuyển", "Đấu súng cự ly gần", "Chuyển mục tiêu liên tục"];

// 20 clip: đủ 4 trang khi pageSize = 6. _id cố định dạng ObjectId để dùng được cho cả MongoDB.
export const EVIDENCE = Array.from({ length: 20 }, (_, i) => {
  const c = CLIPS[i % CLIPS.length];
  const player = i % 2 === 0 ? "Himass" : "TanVuu";
  return {
    _id: (0x5a0000 + i).toString(16).padStart(24, "0"),
    title: `${SCENES[i % SCENES.length]} — ${player} #${i + 1}`,
    player,
    stage: STAGES[i % STAGES.length],
    videoUrl: `/clips/${c.file}.mp4`,
    posterUrl: `/clips/${c.file}.jpg`,
    fps: c.fps,
    verticalRecoilDeg: c.recoil,
    syncOffsetMs: c.sync,
    endorsements: 0,
  };
});

export const PLAYERS = ["Himass", "TanVuu"];
