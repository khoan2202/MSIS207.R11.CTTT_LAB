import { Router } from "express";
import { appealSchema, firstIssue, inspectUntrusted } from "../../shared/appeal.js";
import { CASE_TIMELINE } from "../../shared/evidence.js";
import { compareTimeline, summarizeTelemetry } from "../../shared/telemetry.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { toPublicDraft } from "../models/AppealDraft.js";

export function copilotRoutes({ EvidenceReel, AppealDraft }, { verifyToken }) {
  const router = Router();
  const readLimit = rateLimit({ windowMs: 60_000, max: 100, keyOf: (req) => req.ip });
  const writeLimit = rateLimit({ windowMs: 60_000, max: 10, keyOf: (req) => req.user.uid });

  const withReel = (handler) => async (req, res) => {
    const reel = await EvidenceReel.findById(req.params.id).lean();
    if (!reel) return res.status(404).json({ error: "Không tìm thấy clip." });
    return handler(reel, res);
  };
  router.get("/v2/reels/:id/telemetry", readLimit, withReel((reel, res) => res.json(summarizeTelemetry(reel))));
  router.get("/v2/reels/:id/timeline", readLimit, withReel((reel, res) => res.json(compareTimeline(reel, CASE_TIMELINE))));

  router.get("/v2/appeal-drafts", verifyToken, async (req, res) => {
    const rows = await AppealDraft.find({ authorUid: req.user.uid }).sort({ createdAt: -1 }).limit(20).lean();
    res.json(rows.map(toPublicDraft));
  });

  router.post("/v2/appeal-drafts", verifyToken, writeLimit, async (req, res) => {
    const { viaAgent, ...input } = req.body ?? {};
    const parsed = appealSchema.safeParse(input);
    if (!parsed.success) return res.status(400).json({ error: firstIssue(parsed.error) });
    // Làm sạch lại ở server: không tin rằng client đã làm. Kiểm tra lại độ dài sau khi bỏ ký tự ẩn.
    const { text, flags } = inspectUntrusted(parsed.data.summary);
    const clean = appealSchema.safeParse({ ...parsed.data, summary: text });
    if (!clean.success) return res.status(400).json({ error: firstIssue(clean.error) });
    if (!(await EvidenceReel.findById(clean.data.reelId).lean())) return res.status(404).json({ error: "Không tìm thấy clip." });
    const draft = await AppealDraft.create({ ...clean.data, flags, viaAgent: viaAgent === true, authorUid: req.user.uid });
    res.status(201).json(toPublicDraft(draft));
  });

  return router;
}
