import { Router } from "express";
import { endorseReel } from "../endorse.js";
import { rateLimit } from "../middleware/rateLimit.js";

export function reelRoutes(models, { verifyToken, voterHashOf }) {
  const { EvidenceReel, AppealSignature } = models;
  const router = Router();
  const readLimit = rateLimit({ windowMs: 60_000, max: 100, keyOf: (req) => req.ip });

  router.get("/v2/reels", readLimit, async (_req, res) => {
    res.json(await EvidenceReel.find({}).sort({ _id: 1 }).limit(100).lean());
  });

  async function endorse(req, res) {
    const result = await endorseReel(models, req.params.id, voterHashOf(req.user.uid));
    if (result.status === "missing") return res.status(404).json({ error: "Không tìm thấy clip." });
    if (result.status === "duplicate") return res.status(409).json({ error: "Bạn đã ký ủng hộ clip này rồi." });
    res.json(result.reel);
  }
  // Slide 19 ghi PATCH /endorse, slide 30 ghi POST /signatures: cùng một handler.
  router.patch("/v2/reels/:id/endorse", verifyToken, endorse);
  router.post("/v2/reels/:id/signatures", verifyToken, endorse);

  router.get("/v2/me/signatures", verifyToken, async (req, res) => {
    const rows = await AppealSignature.find({ voterHash: voterHashOf(req.user.uid) }).lean();
    res.json(rows.map((r) => r.reelId.toString()));
  });

  return router;
}
