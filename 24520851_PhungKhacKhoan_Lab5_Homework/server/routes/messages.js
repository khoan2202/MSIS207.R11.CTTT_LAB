import { Router } from "express";
import { ROOM_IDS, validateMessage } from "../../shared/chatRules.js";
import { rateLimit } from "../middleware/rateLimit.js";
import { toPublicMessage } from "../models/Message.js";

export function messageRoutes({ Message }, { verifyToken }) {
  const router = Router();
  const readLimit = rateLimit({ windowMs: 60_000, max: 100, keyOf: (req) => req.ip });
  const writeLimit = rateLimit({ windowMs: 60_000, max: 30, keyOf: (req) => req.user.uid });

  router.get("/v2/rooms/:roomId/messages", readLimit, async (req, res) => {
    const { roomId } = req.params;
    if (!ROOM_IDS.includes(roomId)) return res.status(404).json({ error: "Phòng không tồn tại." });
    const latest = await Message.find({ roomId }).sort({ createdAt: -1 }).limit(50).lean();
    res.json(latest.reverse().map(toPublicMessage));
  });

  router.post("/v2/rooms/:roomId/messages", verifyToken, writeLimit, async (req, res) => {
    const { roomId } = req.params;
    const error = validateMessage({ roomId, text: req.body?.text });
    if (error) return res.status(400).json({ error });
    // Danh tính lấy từ token đã xác thực, KHÔNG lấy từ body (chống mạo danh).
    const doc = await Message.create({
      roomId,
      text: req.body.text,
      viaAgent: req.body.viaAgent === true,
      senderUid: req.user.uid,
      senderName: (req.user.name ?? "Ẩn danh").slice(0, 80),
      role: req.user.role === "moderator" ? "moderator" : "member",
    });
    res.status(201).json(toPublicMessage(doc));
  });
  return router;
}
