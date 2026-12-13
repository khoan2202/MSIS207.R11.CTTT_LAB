// Lọc thuần, tính lúc render. Không có mảng đã lọc nào nằm trong state.
export const filterReels = (reels, { player, stage }) =>
  reels.filter((r) => (!player || r.player === player) && (!stage || r.stage === stage));
