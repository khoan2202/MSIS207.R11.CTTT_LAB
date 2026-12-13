import { createApp } from "./app.js";
import { connectDb, disconnectDb, requireEnv } from "./db.js";
import { EvidenceReel } from "./models/EvidenceReel.js";

const uri = requireEnv("MONGODB_URI");
const PORT = Number(process.env.PORT ?? 3003);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN ?? "http://localhost:5175";

await connectDb(uri);
const server = createApp({ models: { EvidenceReel }, clientOrigin: CLIENT_ORIGIN }).listen(PORT, () => {
  console.log(`API: http://localhost:${PORT} — CORS cho ${CLIENT_ORIGIN}`);
});

const shutdown = async () => {
  server.close();
  await disconnectDb();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
