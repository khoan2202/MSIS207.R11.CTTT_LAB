import { createApp } from "./app.js";
import { startMessageStream } from "./changeStream.js";
import { connectDb, disconnectDb, requireEnv } from "./db.js";
import { initModels, models } from "./models/index.js";
import { createPusherServer, createTokenVerifier } from "./services.js";

const uri = requireEnv("MONGODB_URI");
const voterSecret = requireEnv("VOTER_HASH_SECRET");
const verifyIdToken = createTokenVerifier();
const pusher = createPusherServer();
const PORT = Number(process.env.PORT ?? 3004);
const clientOrigin = (process.env.CLIENT_ORIGIN ?? "http://localhost:5176").split(",").map((s) => s.trim());

await connectDb(uri);
await initModels();
const stopStream = startMessageStream({ Message: models.Message, pusher });
const app = createApp({ models, verifyIdToken, voterSecret, clientOrigin, trustProxy: Number(process.env.TRUST_PROXY ?? 0) });
const server = app.listen(PORT, () => console.log(`API: http://localhost:${PORT} — CORS cho ${clientOrigin.join(", ")}`));

const shutdown = async () => {
  server.close();
  await stopStream();
  await disconnectDb();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
