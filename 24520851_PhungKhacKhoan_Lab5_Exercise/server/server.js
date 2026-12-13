import { createApp } from "./app.js";
import { startMessageStream } from "./changeStream.js";
import { connectDb, disconnectDb, requireEnv } from "./db.js";
import { EvidenceReel } from "./models/EvidenceReel.js";
import { Message } from "./models/Message.js";
import { createPusherServer, createTokenVerifier } from "./services.js";

const uri = requireEnv("MONGODB_URI");
const verifyIdToken = createTokenVerifier();
const pusher = createPusherServer();
const PORT = Number(process.env.PORT ?? 3003);
// Nhiều nguồn cách nhau bằng dấu phẩy (dev + preview).
const CLIENT_ORIGIN = (process.env.CLIENT_ORIGIN ?? "http://localhost:5175").split(",").map((s) => s.trim());

await connectDb(uri);
const stopStream = startMessageStream({ Message, pusher });
const server = createApp({ models: { EvidenceReel, Message }, verifyIdToken, clientOrigin: CLIENT_ORIGIN }).listen(PORT, () => {
  console.log(`API: http://localhost:${PORT} — CORS cho ${CLIENT_ORIGIN}`);
});

const shutdown = async () => {
  server.close();
  await stopStream();
  await disconnectDb();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
