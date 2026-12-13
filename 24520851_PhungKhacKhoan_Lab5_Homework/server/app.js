import express from "express";
import cors from "cors";
import path from "node:path";
import { createVoterHasher } from "./endorse.js";
import { createVerifyFirebaseToken } from "./middleware/verifyFirebaseToken.js";
import { copilotRoutes } from "./routes/copilot.js";
import { messageRoutes } from "./routes/messages.js";
import { reelRoutes } from "./routes/reels.js";

export function createApp({ models, verifyIdToken, voterSecret, clientOrigin = "http://localhost:5176", trustProxy = 0, staticDir, logger = console }) {
  const app = express();
  app.disable("x-powered-by");
  app.set("trust proxy", trustProxy);
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: "10kb" }));

  const verifyToken = createVerifyFirebaseToken(verifyIdToken);

  app.get("/api/health", (_req, res) => res.json({ ok: true }));
  app.use("/api", reelRoutes(models, { verifyToken, voterHashOf: createVoterHasher(voterSecret) }));
  app.use("/api", copilotRoutes(models, { verifyToken }));
  app.use("/api", messageRoutes(models, { verifyToken }));
  app.use("/api", (_req, res) => res.status(404).json({ error: "Endpoint không tồn tại." }));

  // Production: một dịch vụ phục vụ cả API lẫn giao diện đã build (không cần CORS).
  if (staticDir) {
    app.use(express.static(staticDir, { setHeaders: (res) => res.set("X-Content-Type-Options", "nosniff") }));
    // URL không có đuôi file => trả index.html cho React Router; file thiếu => 404 thật.
    app.get("/{*splat}", (req, res, next) => (path.extname(req.path) ? next() : res.sendFile(path.join(staticDir, "index.html"))));
  }

  app.use((err, _req, res, _next) => {
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "JSON không hợp lệ." });
    if (err.name === "CastError" || err.name === "ValidationError") return res.status(400).json({ error: "Dữ liệu không hợp lệ." });
    logger.error("[server error]", err);
    res.status(500).json({ error: "Lỗi máy chủ." });
  });
  return app;
}
