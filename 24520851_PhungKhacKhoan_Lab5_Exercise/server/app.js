import express from "express";
import cors from "cors";
import { createVerifyFirebaseToken } from "./middleware/verifyFirebaseToken.js";
import { messageRoutes } from "./routes/messages.js";
import { reelRoutes } from "./routes/reels.js";

// Models truyền qua tham số: server.js truyền model Mongoose, test truyền model giả.
export function createApp({ models, verifyIdToken, clientOrigin = "http://localhost:5175", logger = console }) {
  const app = express();
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: "10kb" }));

  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api", reelRoutes(models));
  app.use("/api", messageRoutes(models, { verifyToken: createVerifyFirebaseToken(verifyIdToken) }));
  app.use("/api", (_req, res) => res.status(404).json({ error: "Endpoint không tồn tại." }));

  // Express nhận ra error handler nhờ đủ 4 tham số.
  app.use((err, _req, res, _next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "JSON không hợp lệ." });
    if (err.name === "CastError") return res.status(400).json({ error: "Mã định danh không hợp lệ." });
    if (err.name === "ValidationError") return res.status(400).json({ error: "Dữ liệu không hợp lệ." });
    logger.error("[server error]", err);
    res.status(500).json({ error: "Lỗi máy chủ." });
  });
  return app;
}
