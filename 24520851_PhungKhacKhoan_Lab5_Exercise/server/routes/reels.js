import { Router } from "express";

// Express 5 tự bắt promise reject => không cần try/catch + next(err) như slide 1.2.
export function reelRoutes({ EvidenceReel }) {
  const router = Router();

  router.get("/v2/reels", async (req, res) => {
    // Chỉ nhận chuỗi: ?player[$ne]=x tạo ra object, đưa thẳng vào query là NoSQL injection.
    const filter = typeof req.query.player === "string" && req.query.player ? { player: req.query.player } : {};
    res.json(await EvidenceReel.find(filter).sort({ _id: 1 }).limit(100).lean());
  });

  // $inc chạy nguyên tử ngay trong MongoDB: n request đồng thời => tăng đúng n.
  router.patch("/v2/reels/:id/endorse", async (req, res) => {
    const updated = await EvidenceReel.findByIdAndUpdate(
      req.params.id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true },
    );
    if (!updated) return res.status(404).json({ error: "Không tìm thấy clip." });
    res.json(updated);
  });

  return router;
}
