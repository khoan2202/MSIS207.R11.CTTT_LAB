// Dữ liệu GIẢ LẬP. Tên người chơi và tên chiến dịch lấy theo đề Lab 5; clip, telemetry và thời điểm quay
// do sinh viên tự đặt, KHÔNG phải bằng chứng thật. fps khớp với fps đã mã hóa của file trong public/clips.
const CLIPS = [
  { file: "r1", fps: 60, recoil: 14.2, sync: 0 },
  { file: "r2", fps: 60, recoil: 11.8, sync: 4 },
  { file: "r3", fps: 60, recoil: 17.5, sync: -3 },
  { file: "r4", fps: 57, recoil: 13.1, sync: 18 },
  { file: "r5", fps: 60, recoil: 9.4, sync: 2 },
  { file: "r6", fps: 52, recoil: 19.7, sync: 46 },
];
const SCENES = ["Giữ tâm súng trường 100 m", "Phản xạ xoay 180°", "Ghìm tâm khi di chuyển", "Đấu súng cự ly gần", "Chuyển mục tiêu liên tục"];
export const PLAYERS = ["Himass", "TanVuu"];
export const STAGES = ["Vòng bảng", "Bán kết", "Chung kết"];

export const REELS = Array.from({ length: 12 }, (_, i) => {
  const c = CLIPS[i % CLIPS.length];
  const player = PLAYERS[i % 2];
  return {
    _id: (0x5b0000 + i).toString(16).padStart(24, "0"),
    title: `${SCENES[i % SCENES.length]} — ${player} #${i + 1}`,
    player,
    stage: STAGES[Math.floor(i / 2) % STAGES.length],
    videoUrl: `/clips/${c.file}.mp4`,
    posterUrl: `/clips/${c.file}.jpg`,
    fps: c.fps,
    verticalRecoilDeg: c.recoil,
    syncOffsetMs: c.sync,
    recordedAt: new Date(Date.UTC(2026, 8, 10 + i, 12)).toISOString(),
    simulated: true,
    endorsements: 0,
  };
});

// Mốc sự kiện CÓ THẬT, tóm tắt trung lập theo báo. Thời điểm là giờ bài báo được đăng (UTC).
export const CASE_TIMELINE = [
  {
    id: "ban-announced",
    at: "2026-09-23T09:58:40.000Z",
    title: "KRAFTON công bố cấm vĩnh viễn Himass và TanVuu",
    summary: "Theo KRAFTON, điều tra xác nhận hai tuyển thủ dùng thông tin bên ngoài trong trận (stream sniping). Án phạt gồm khóa tài khoản và mất quyền dự giải chính thức.",
    source: { name: "Inven Global", url: "https://www.invenglobal.com/articles/26456/krafton-permanently-bans-2-stream-sniping-players-officially-apologizes-to-soopi" },
  },
  {
    id: "teams-object",
    at: "2026-09-23T11:04:02.000Z",
    title: "Hai đội lên tiếng về mức phạt",
    summary: "GAM x TE cho rằng án cấm vĩnh viễn là quá nặng và đề nghị xem xét lại; Anyone's Legend xem xét quy định để hỗ trợ quyền kháng nghị của tuyển thủ.",
    source: { name: "Inven Global", url: "https://www.invenglobal.com/articles/26457/teams-of-himass-and-tanvuu-object-to-permanent-pubg-bans" },
  },
];
